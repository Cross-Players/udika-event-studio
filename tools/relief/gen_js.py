import json
S=json.load(open('out/specs.json'))
MAP={  # khoá mô hình → (mẫu ảnh, tên, ẩn vì trùng?, ref ảnh, ghi chú)
 'ud_welcomearch_castle':('castle','Cổng chào bơm hơi lâu đài cầu vồng (8,05 × 5,06 m – theo bản vẽ)',False),
 'ud_welcomearch_candy':('candy','Cổng chào bơm hơi kẹo ngọt – hoa (8,07 × 4,53 m – theo bản vẽ)',False),
 'ud_candyarch':('candy','Cổng hơi hoa kẹo ngọt (trùng mẫu cổng kẹo ngọt – dùng chung bản dựng đúng ảnh)',True),
 'ud_welcomearch_space':('space','Cổng chào bơm hơi vũ trụ vàng – tím (≈8 × 5,2 m – ước lượng)',False),
 'ud_spacearch':('space440','Cổng hơi vũ trụ vàng – tím, bản in "Strive For Excellence" (≈8 × 4,4 m – ước lượng)',False),
 'ud_familyarch':('family','Cổng hơi gia đình xanh lá "We are Family!" (≈8 × 6 m – ước lượng)',False),
 'ud_welcomearch_forest':('forest','Cổng chào bơm hơi rừng "Mysterious Adventure" (≈8 × 6,5 m – ước lượng)',False),
 'ud_junglearch':('forest','Cổng hơi rừng thú (trùng mẫu cổng rừng – dùng chung bản dựng đúng ảnh)',True),
 'ud_gradarch_start':('welcome','Cổng hơi chuyển màu WELCOME – khinh khí cầu, băng START (≈9 × 5,1 m – ước lượng)',False),
 'ud_welcomearch_v':('v','Cổng chào bơm hơi chữ V (8,04 × 4,28 m – theo bản vẽ)',False),
 'ud_welcomearch_geo':('v','Cổng chào hình học (trùng cổng chữ V – dùng chung bản dựng đúng ảnh)',True),
 'ud_sportarch':('v','Cổng hơi thể thao (trùng cổng chữ V – dùng chung bản dựng đúng ảnh)',True),
 'ud_airpin_orange':('pin_o','Ki bowling bơm hơi cỡ lớn – màu cam (cao ≈1,2 m, ước lượng)',False),
 'ud_airpin_yellow':('pin_y','Ki bowling bơm hơi cỡ lớn – màu vàng (cao ≈1,2 m, ước lượng)',False),
 'ud_airpin_red':('pin_r','Ki bowling bơm hơi cỡ lớn – màu đỏ (cao ≈1,2 m, ước lượng)',False),
 'ud_airpin_pink':('pin_p','Ki bowling bơm hơi cỡ lớn – màu hồng (cao ≈1,2 m, ước lượng)',False),
 'ud_twistarch_tron':('twist','Cổng hơi cầu vồng xoắn bóng chân (10 × 5,5 m – theo bản vẽ)',False),
}
out=open('relief_core.js').read()
out+="\nObject.assign(UDX_RELIEF,"+json.dumps({k:{kk:vv for kk,vv in v.items() if kk not in('iou','iouBack','Hd','dims')} for k,v in S.items()},separators=(',',':'))+");\n"
out+="var UDX_RELIEF_MAP="+json.dumps({k:v[0] for k,v in MAP.items()},ensure_ascii=False)+";\n"
out+="""(function(){ const NM=%s, HIDE=%s;
  Object.entries(UDX_RELIEF_MAP).forEach(([k,r])=>{ const b=(g,h)=>{ udxRelief(g,r); };
    if(!M3[k]) defNew(k,NM[k],['cong chao','cong hoi'],b); else { M3[k].b=b; M3[k].n=NM[k]; }
    ['__v1','__v2'].forEach(s=>{ if(M3[k+s]) M3[k+s].b=b; });   /* bản cũ sai hình: KHÔNG giữ lại – dự án cũ tải lại cũng thấy bản đúng */
    if(UDX_BASE[k]) UDX_BASE[k]=b; if(UDX_PENDING[k]) delete UDX_PENDING[k];
    if(HIDE[k]) M3[k].alias=true; });
})();
""" % (json.dumps({k:v[1] for k,v in MAP.items()},ensure_ascii=False), json.dumps({k:True for k,v in MAP.items() if v[2]}))
MET=json.load(open('out/metrics.json'))
REF={'castle':['cong_lau_dai_anh','cong_lau_dai_ban_ve'],'candy':['cong_keo_anh_2','cong_keo_anh_1','cong_keo_ban_ve'],'space':['cong_vu_tru'],'space440':['s440_r1c2_cong_vu_tru_chu','anh_su_kien_5ba0c31a'],
 'family':['s440_r0c2_cong_gia_dinh','anh_that_4419c002'],'forest':['cong_rung','anh_that_05b6ecb7'],'welcome':['s440_r1c1_cong_welcome','anh_that_f99483a0'],'v':['cong_hinh_hoc','cong_chu_v_ban_ve'],'twist':['s440_r2c1_cong_xoan','ban_ve_99dec4d6']}
REF.update({'pin_o':['ki_bowling_hoi'],'pin_y':['ki_bowling_hoi'],'pin_r':['ki_bowling_hoi'],'pin_p':['ki_bowling_hoi']})
BAD={'twist':'ảnh nguồn chụp chéo phối cảnh: chân bóng bên phải to hơn bên trái, bản vẽ là đối xứng – cần ảnh chính diện để dựng lại'}
qa=[]
for k,(r,nm,hide) in MAP.items():
    m=MET.get(r,{'iou':0,'dE_median':99}); sp=S[r]; ok=m['iou']>=.93 and m['dE_median']<=15 and r not in BAD
    st=('AUTO_APPROVED_VERIFIED' if sp['dims']=='drawing' else 'AUTO_APPROVED_ESTIMATED') if ok else 'NEEDS_REWORK'
    chk=f"dựng lại 18:25–19:00 theo ẢNH THẬT, giống nguyên ảnh (phồng theo bóng ảnh + chiếu ảnh gốc); so ảnh gốc ↔ render cùng góc: IoU bóng {m['iou']}, ΔE trung vị {m['dE_median']}; khung bao {sp['W']}×{sp['H']}×{sp['D']} m"+('; mặt sau suy luận (trơn theo mảng màu) vì chưa có ảnh mặt sau' if sp.get('backInferred') else '; mặt sau theo ảnh góc sau')+('; '+BAD[r] if r in BAD else '')+('; mẫu trùng – ẩn khỏi kho, dự án cũ vẫn mở được' if hide else '')
    qa.append([k,st,sp['dims'],[('audit/ref-dot25/' if r.startswith('pin_') else 'audit/ref-cong-1900/')+f+'.jpg' for f in REF[r]],chk])
out+='''/* bộ 4 ki bowling hơi: 4 ki dựng đúng ảnh, đặt cạnh nhau như ảnh (cam, vàng, đỏ, hồng), mỗi ki 1 túi khí có van – chọn riêng từng ki */
(function(){ const L=[['pin_o',-.66],['pin_y',-.22],['pin_r',.22],['pin_p',.66]], b=(g,h)=>{ const A=udxAirRec(); L.forEach(([r,x],i)=>{ const s=new THREE.Group(); udxRelief(s,r); s.position.x=x; g.add(s); udxAirMerge(A,s.userData.air,x,0,'ki '+(i+1)+' – '); delete s.userData.air; }); g.userData.air=A; };
  if(M3.ud_airpins4_set) M3.ud_airpins4_set.b=b;
  if(typeof UDX_COLL!=='undefined'&&UDX_COLL.ud_airpins4_set) UDX_COLL.ud_airpins4_set.m.forEach((m,i)=>{ m.x=L[i][1]; }); })();
'''
out+="(function(){ "+json.dumps(qa,ensure_ascii=False)+".forEach(([k,st,dims,ref,checks])=>{ UDX_QA[k]={status:st,ver:'18:25 làm lại',dims,ref,checks}; }); })();\n"
open('fix23r.js','w').write(out)
print(len(out))
