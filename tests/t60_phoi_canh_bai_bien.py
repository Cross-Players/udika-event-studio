"""Ảnh chụp ngang → phối cảnh ước tính. Có thể truyền BEACH_IMG và THREE_R128 để thử WebGL thật."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
THREE = os.environ.get("THREE_R128")
IMAGE = os.environ.get("BEACH_IMG")
CHROME = os.environ.get("CHROME")

with sync_playwright() as p:
    args = ["--no-sandbox", "--enable-webgl", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    browser = p.chromium.launch(executable_path=CHROME, args=args)
    page = browser.new_page(viewport={"width": 1480, "height": 940})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def route(request):
        url = request.request.url
        if url.endswith("/vendor/three-r128.min.js"):
            request.fulfill(path=THREE or str(ROOT / "tests/mock.js"), content_type="application/javascript")
        elif url.startswith("http"):
            request.abort()
        else:
            request.continue_()

    page.route("**/*", route)
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_function("R && !!DBX")
    page.evaluate("S.tab='site'; render()")
    page.locator("[data-act=venueopen]").first.click()
    if IMAGE:
        page.locator("#vFile").set_input_files(IMAGE)
    else:
        fixture = page.evaluate("""() => {
          const c=document.createElement('canvas'); c.width=512; c.height=344;
          const x=c.getContext('2d');
          x.fillStyle='#3587cc'; x.fillRect(0,0,512,210);
          x.fillStyle='#00768a'; x.fillRect(0,210,512,36);
          x.fillStyle='#e8cba7'; x.fillRect(0,246,512,98);
          x.fillStyle='#556334'; x.fillRect(360,108,152,156);
          return Array.from(atob(c.toDataURL().split(',')[1]), s=>s.charCodeAt(0));
        }""")
        page.locator("#vFile").set_input_files({
            "name": "beach-fixture.png", "mimeType": "image/png", "buffer": bytes(fixture)
        })
    page.wait_for_selector("#vKind")
    baseline = page.evaluate("""() => {
      const source=VEN.proc;
      if(VEN.clean!==source) throw new Error('Ảnh chưa có vùng cần dọn phải dùng trực tiếp');
      const tree={t:'tree',c:[100,100],r:20,name:'Dừa'};
      S.venue.objs.push(tree); vClean();
      const cleaned=VEN.clean;
      if(cleaned===source) throw new Error('Vùng cây phải tạo nền đã dọn riêng');
      tree.name='Dừa 1'; tree.h=8; vClean();
      if(VEN.clean!==cleaned) throw new Error('Đổi tên hoặc chiều cao đang xử lý lại nền');
      tree.r=25; vClean();
      if(VEN.clean===cleaned) throw new Error('Đổi hình vùng cây phải cập nhật nền');
      S.venue.objs.pop(); vClean();
      if(VEN.clean!==source) throw new Error('Xóa vùng cuối cùng phải trả lại nền ảnh');
      const patch=vBeachSand(VEN.img).image;
      const pixel=Array.from(patch.getContext('2d').getImageData(60,60,1,1).data);
      const flat=document.createElement('canvas');
      flat.width=flat.height=100;
      const ctx=flat.getContext('2d'); ctx.fillStyle='#2288cc'; ctx.fillRect(0,0,100,100);
      if(vBeachSand(flat)!==null || pixel[0]<=pixel[2]) throw new Error('Mẫu vân cát không hợp lệ');
      return [S.site.w, S.site.d, S.venue.img.key, S.venue.objs.length];
    }""")
    page.locator("[data-vstep=out]").click()
    page.locator("[data-vact=beach]").click()
    page.wait_for_function("vBeachView() && R.ground.userData.beachSand===true")
    assert page.evaluate("[S.site.w, S.site.d, S.venue.img.key, S.venue.objs.length]") == baseline
    assert page.evaluate("orbit.phi>1 && snapshotProject().venue.view==='beach3d'")
    if THREE:
        assert page.evaluate("""() => {
          const sea=R.world.children.find(o=>o.userData.beachSea);
          const n=R.ground.geometry.attributes.normal;
          return !!sea && n.getY(0)>.9 && UDX_ENV.length>=9 && R.stations.length>0
            && R.stations.every(g=>!g.children.some(o=>o.isSprite&&o.visible));
        }""")
        x, y = page.evaluate("""() => {
          const canvas=R.renderer.domElement, b=canvas.getBoundingClientRect(), ray=new THREE.Raycaster();
          for(const [u,v] of [[.13,.54],[.23,.5],[.16,.7],[.31,.58],[.57,.76]]){
            const x=b.left+b.width*u, y=b.top+b.height*v;
            ray.setFromCamera(new THREE.Vector2(u*2-1,1-v*2),R.camera);
            if(document.elementFromPoint(x,y)===canvas&&!ray.intersectObjects([...R.props,...R.stations],true).length) return [x,y];
          }
          throw new Error('Không tìm thấy chỗ nền trống để kéo xoay');
        }""")
        before = page.evaluate("orbit.theta")
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+100, y+30, steps=8)
        page.mouse.up()
        assert page.evaluate("orbit.theta") != before
    page.locator('[data-vview="photo"]').click()
    page.wait_for_selector("#vOv")
    page.locator('[data-vview="3dp"]').click()
    page.wait_for_function("!vBeachView() && R.ground.userData.beachSand!==true")
    if THREE:
        assert page.evaluate("R.stations.some(g=>g.children.some(o=>o.isSprite&&o.visible))")
    page.locator('[data-vview="beach3d"]').click()
    page.wait_for_function("R.ground.userData.beachSand===true")
    page.reload()
    page.wait_for_function("vBeachView() && R.ground.userData.beachSand===true")
    assert page.evaluate("[S.site.w, S.site.d, S.venue.img.key, S.venue.objs.length]") == baseline
    assert not errors, errors
    browser.close()
print("KẾT QUẢ: ĐẠT – nhập ảnh, lấy vân cát, đổi chế độ và tải lại dự án")
