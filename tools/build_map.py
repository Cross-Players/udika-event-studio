import json,openpyxl,os,shutil,re
from PIL import Image
names=json.load(open('/tmp/cat/allnames.json'))
idx={int(l.split('\t')[0]):l.split('\t')[1] for l in open('/home/claude/refsheets/index.tsv')}
U='/mnt/user-data/uploads/'
kt=json.load(open('/tmp/cat/ktsrc.json')); dm=json.load(open('/tmp/cat/dmsrc.json'))
games=json.load(open('/tmp/cat/games.json'))
# ---- old matches from kiểm định
wb=openpyxl.load_workbook('/home/claude/audit/UDIKA_kiem_dinh_kho_3D.xlsx',read_only=True)
old={r[1]:(r[5],r[7]) for r in list(wb['Kiểm định'].iter_rows(values_only=True))[1:] if r[7]!='Thiếu ảnh tham chiếu'}
# ---- chat photo indices (tờ ghép ảnh 23–25/11), soát bằng mắt
CHAT={'sack':[309],'rope':[76],'skis':[209],'tire':[203,239],'boat':[210],'goal':[95,96],'bucket':[143,144],'waterball':[54],'blindfold':[245,247],'cone':[197,217],
 'puzzle':[],'easel':[],'flag':[],'tarp':[162],'ringfloat':[301,311],'bananaboat':[210],'hamsterwheel':[300],'giantballs':[302],'stripepole':[305],'ahurdle':[287],'parachute':[124],
 'bowlingset':[133],'dartboard':[51,121],'ringtoss':[62,63,227],'basketballshoot':[140],'skiblue':[268],'skiyellow':[268],'trampoline':[],'kt_stilts':[83],'kt_drumrack':[109],
 'kt_buzzer':[108],'kt_velcrotarget':[125],'kt_tug4':[76],'kt_nonla':[233],'ud_nonla':[233],'kt_mat_ludo':[],'kt_airbowling':[99,116,133],'kt_climbwall':[24,59],'dm_climb10':[24,59],
 'dm_slingshot':[89,97,204],'dm_golf':[98],'kt_golfmat':[98],'dm_wallclimb':[79,80],'dm_ropeweb':[81,82],'dm_rattanhoop':[],'gg_hammer':[214,318],'kt_rainbowtunnel':[202],
 'ud_fingertree':[249],'ud_pyramidtent':[250],'ud_clownsuit':[252],'ud_crane':[255],'ud_stringcrane':[255],'ud_slingpuck':[256],'ud_rollball':[258,263,265],'ud_rcsoccer':[259],
 'ud_footmat':[261],'ud_hoophelmet':[264],'ud_hangframe':[266],'ud_puppeteer':[267],'ud_balltray':[268],'ud_officialhat':[269],'ud_velcrobelt':[257],'ud_footpump':[262],
 'ud_tires':[239],'ud_cardhouse':[241],'ud_megablocks':[240],'ud_slates':[242],'ud_numcards':[244],'ud_cartons':[246],'ud_letterboards':[248],'ud_blindfold':[245,247],
 'ud_memorycards':[234],'ud_sticktower':[235],'ud_cardring':[236],'ud_hulahoops':[237],'ud_puzzlebox':[238],'ud_bamboobridge':[224],'ud_bow':[226],'ud_boxtable':[228],
 'ud_waterpipe':[215,221],'ud_waistbasket':[216],'ud_conestraws':[223],'ud_trampball':[219],'ud_ropering':[211,213],'ud_hanoi':[152],'ud_ballrun':[271,272,273],
 'ud_ringboat':[308,310],'ud_airhurdles':[306],'ud_woodcart':[307],'ud_ninjatruss':[312,313],'truss':[312,313],'ud_balloonlanes':[319,324,325],'ud_cloudladder':[329],
 'kt_airladder':[329],'ud_handleball':[302],'vic_giantball':[302],'kt_earthball':[302],'dm_teampants':[],'kt_balanceball':[160],'radishpull':[],'dm_hopper':[]}
# ---- docx trò chơi
DOCX={'sack':'NHẢY BAO BỐ ĐỘI MŨ BẢO HIỂM','kt_sackcolor':'NHẢY BAO BỐ ĐỘI MŨ BẢO HIỂM','tire':'KÉO LỐP','dm_tires':'CHẠY LỐP','tarp':'KHIÊNG NGƯỜI','ladder':'THANG CHỮ A',
 'parachute':'BẠT SẮC MÀU','kt_chute3':'BẠT SẮC MÀU','kt_hula':'CHUYỀN VÒNG ĐOÀN KẾT','walkingtrack':'BÁNH XE MỀM','dm_fabricwheel':'BÁNH XE MỀM','skis':'LƯỚT VÁN CẠN',
 'kt_tug4':'KÉO CO 4 NGƯỜI','kt_met':'VẬN CHUYỂN MẸT','kt_airtubes':'ĐUA ỐNG HƠI','vic_airtube':'ĐI TRÊN ỐNG PHAO','dm_hopper':'ĐUA THÚ NHÚN','vic_giantball':'BÓNG KHỔNG LỒ',
 'kt_shoe5':'DÉP 5 CHÂN','vic_horse':'CƯỠI NGỰA HƠI','kt_drumrack':'BỊT MẮT ĐÁNH TRỐNG','kt_pushball':'ĐẨY BÓNG KHỔNG LỒ','kt_giantbasket':'NÉM BÓNG RỔ KHỔNG LỒ',
 'pvcpipe':'LẤY BÓNG TRONG ỐNG','ud_waterpipe':'LẤY BÓNG TRONG ỐNG','ud_waistbasket':'HỨNG BÓNG TRƯỚC BỤNG','ud_bamboobridge':'GÁNH RƠM QUA CẦU','archery':'BẮN CUNG',
 'ud_boxtable':'NÉM ĐỔ TIÊU CỰC','ud_ropering':'CHIẾC VÒNG KHÉO LÉO','ud_hanoi':'XẾP THÁP TRÍ TUỆ','ud_cardhouse':'XẾP THÁP MÀU','dm_numbermat':'MÊ CUNG SỐ',
 'kt_mat_rcv':'RUNG CHUÔNG VÀNG','kt_mat_rgy':'BẠT Ô MÀU','ud_nonla':'LẬT NÓN','ud_numcards':'NHANH NHƯ CHỚP','ud_letterboards':'GHÉP CHỮ THEO CHỦ ĐỀ',
 'ud_pyramidtent':'KIM TỰ THÁP KHỔNG LỒ','ud_fingertree':'IN TRANH VÂN TAY','ud_cartons':'XẾP HỘP','ud_clownsuit':'VỖ BÉO CHÚ HỀ','bowlingset':'NÉM BOWLING',
 'dm_yoga':'BÓNG YOGA','kt_yoga75':'BÓNG YOGA','bucket':'ĐỘI MŨ ĐỔ NƯỚC','kt_bucket':'ĐỘI MŨ ĐỔ NƯỚC','kt_basin':'CÕNG NHAU VỚT CÁ','kt_basket':'BÓNG RỔ ĐẶC BIỆT',
 'kt_balls':'NÉM BÓNG VÀO RỔ','blindfold':'MUÔN THÚ HỢP NHẤT','ud_conestraws':'CÕNG NHAU LẤY ỐNG HÚT','kt_halfpipe':'GHÉP MÁNG TRUYỀN NƯỚC','kt_crawltunnel':'CHUI HẦM',
 'trolleyspk':'ÂM NHẠC VUI','bottle':'LẤY CHAI','kt_velcrotarget':'SÚT BÓNG ĐIỂM CAO','ud_slingpuck':'BẮN ĐỔ MỤC TIÊU','kt_towelvb':'BÓNG CHUYỀN BẠT','kt_tower8':'XẾP THÁP GỖ'}
# ---- ảnh 25/11 (các đợt)
BATCH={'sack':['ebb3269d','e02137cf','b8881d29'],'kt_sackcolor':['6fa094c2'],'kt_wheelbarrow':['4aa22918','9f7a7b79'],'kt_woodboat':['b5e86d23','36527291'],
 'kt_nonla':['ea0fe837','47d0dc91','89cac054'],'ud_nonla':['ea0fe837'],'kt_mat_ludo':['59ae7214','92553376'],'sumo':['1aeadca0'],'kt_sumored':['1aeadca0'],
 'kt_bunker':['ae8a7556'],'boat':['ae8a7556'],'dm_slidebig':['955dc2dd','ca07f0ba'],'vic_waterslide':['955dc2dd'],'kt_climbwall':['1913f878','e132f60d'],
 'humanfoosball':['aaef97f5'],'vic_foosball':['aaef97f5'],'tire':['9dad7126','d343cc50'],'dm_tires':['9dad7126','d343cc50'],'bumperpitch':['d343cc50','09e145ec'],
 'dm_racegate':['09e145ec','cdf571a5'],'dm_checkgate':['09e145ec'],'dm_pool24':['32a676a9'],'kt_airtubes':['d3cf506f','9fb75534'],'vic_airtube':['9fb75534'],
 'ud_clearballhouse':['dec3d9fc','1b1a11b6','e5c2f0c6'],'kt_ballblower':['dec3d9fc'],'dartboard':['1e4751b0','e7dc2d40','f1e0194d'],'gg_dartblue':['8aacc75a'],
 'kt_airbowling':['c3af3d1a'],'kt_steadyhand':['75fdad29','086ea5ed'],'kt_buzzer':['141b22d0','ed73e106'],'ud_xmastree':['b866f83a'],'ud_snowman':['b866f83a'],
 'ud_candyarch':['be5b868e'],'ud_spacearch':['5ba0c31a'],'ud_tigerbounce':['47a19f9c'],'dm_rainbowgate':['160437af','99dec4d6'],'dm_wallcross':['7f6c7e9f','80ffa85b','36527291'],
 'ringfloat':['67efeb89','c6e2f779'],'ud_batball':['68afefe0'],'ud_familyarch':['4419c002'],'ud_junglearch':['05b6ecb7'],'kt_stickcatch':['6e931fc0','c626665d','d9db2afd'],
 'kt_claw':['c44a5442'],'kt_balanceball':[],'walkingtrack':['8385ac09'],'kt_obstacle14':['ad2f0157'],'ud_crawlover':[]}
BATCH['kt_mat_ludo']=['92553376','353b29d9']

BATCH.update({'ud_beltball':['80928221'],'ud_beltball_nguoi':['80928221'],'ud_tankloop':['8385ac09'],'ud_tankloop_nguoi':['8385ac09'],'ud_stringtower':['da128d35'],'ud_stringtower_nguoi':['da128d35'],
 'ud_holeraft7':['67efeb89','c6e2f779'],'ud_holeraft4':['c6e2f779'],'ud_ballswing':['0729d7e9','0900fa91'],'ud_airmaze_red':['58c131f1'],'ud_obstacle_slide':['2ad01238'],'ud_obstacle_ry':['ad2f0157'],
 'ud_obstacle_ryb':['681edfc5'],'ud_obstacle_bw':['1d190d7d'],'ud_twistarch':['160437af','99dec4d6'],'ud_twistarch_tron':['160437af'],'ud_airstick_band':['d3cf506f'],'ud_airstick_yellow':['d3cf506f'],
 'ud_horsestick':['8e042938'],'ud_airtubes26':['9fb75534'],'ud_airtubes15':['9fb75534'],'ud_xmastree_air':['b866f83a'],'ud_snowman_air':['b866f83a'],'ud_kidarch_candy':['be5b868e'],
 'ud_airmaze_orange':['c088598f','80ffa85b'],'ud_puzzlewall':['7f6c7e9f','36527291'],'ud_hammer_wo':['68afefe0'],'ud_treearch_family':['4419c002'],'ud_treearch_rainbow':['05b6ecb7'],
 'ud_gradarch_start':['f99483a0'],'ud_stickcatch_den':['d9db2afd'],'ud_stickcatch_vang':['d9db2afd'],'ud_boxing':['f4c4ef25','05bb368f'],'ud_clawmachine':['03b41c6b','c44a5442'],
 'ud_clawmachine_trang':['c44a5442'],'ud_humanclaw':['9f7a7b79','59ae7214'],'ud_humanclaw_full':['480e0079','270339d6']})
BATCH['kt_mat_ludo']=['92553376','353b29d9']; BATCH['kt_wheelbarrow']=['453afeb3','ecb46273','fb1a761a','7935aee6','bcd64d35']; BATCH['ud_humanclaw']=['9f7a7b79','59ae7214']
CHAT.update({'decorarch':[22],'ud_crawlring':[328],'ud_posthurdle':[322],'gg_sanddart':[52],'gg_airgoal':[95,96],'slide':[20,21,23]})
kt['easel']='KingTool PDF tr.1 (giá tranh)'
import shutil; shutil.copy('/tmp/cat/ref_kt_easel.jpg','/tmp/cat/ref_easel.jpg')
def up(h):
    for e in ('png','jpg'):
        f=f'{U}{h}-image.{e}'
        if os.path.exists(f): return f
GROUPS=[('sk_','Ảnh phối cảnh sân khấu/nhà bạt/tiệc 369–437 (mẫu dựng từ nhóm ảnh này)'),('tr_','Ảnh cây theo loài 335–348'),('palm','Ảnh dừa/cau 330–334, 339, 340, 344')]
GENERIC={'paper','tape','spool','stake','marker','whistle','mic','envelope','lockbox','pingpong','firstaid','bottle','towel','bin','cooler','tablecloth','chaircover','tablenum','generic','person','crowd','car','streetlamp','townhouse','villa','pavilion','aptblock','flagpole','lanternstring','deck','ledcab','movinghead','par','strobe','laser','blinder','followspot','fog','speaker','mixer','generator','roundtable','longtable','chair','scoreboard','sign','banner','redcarpet','stanchion','backdrop','stall','tent','featherflag','bunting','poncho','trolleyspk'}
rows=[]
for k,n in names.items():
    src=[]; files=[]
    if k in old: src.append(f'Ảnh chat: {old[k][0]} ({old[k][1]})')
    if k in kt: src.append(kt[k]); files.append(f'/tmp/cat/ref_{k}.jpg')
    if k in dm: src.append(dm[k]); files.append(f'/tmp/cat/ref_{k}.jpg')
    if os.path.exists(f'/tmp/cat/ref_{k}.jpg') and k.startswith('vic_'): src.append('LIST VIC (Excel)'); files.append(f'/tmp/cat/ref_{k}.jpg')
    if CHAT.get(k): src.append('Ảnh chat số '+', '.join(map(str,CHAT[k]))); files+= [up(idx[i].split('-')[0]) for i in CHAT[k] if i in idx]
    if k in DOCX:
        g=[x for x in games if x['title'].strip()==DOCX[k] and x['imgs']]
        if g: src.append('BẢN THẢO trò chơi: "'+DOCX[k]+'"'); files.append(g[0]['imgs'][0] if g[0]['imgs'][0].startswith('/') else '/tmp/cat/'+g[0]['imgs'][0])
    if BATCH.get(k): src.append('Ảnh gửi 25/11: '+', '.join(BATCH[k])); files+=[up(h) for h in BATCH[k]]
    for pre,txt in GROUPS:
        if k.startswith(pre) and not src: src.append(txt)
    files=[f for f in files if f and os.path.exists(f)]
    if src and files: lv='Có ảnh riêng'
    elif src: lv='Có ảnh theo nhóm'
    elif k in GENERIC: lv='Đồ phổ thông – không cần ảnh riêng'
    else: lv='CHƯA CÓ ẢNH'
    rows.append((k,n,' · '.join(src),lv,files))
json.dump(rows,open('/home/claude/audit/map.json','w'),ensure_ascii=False)
import collections; print(collections.Counter(r[3] for r in rows)); print([r[0]+':'+r[1][:25] for r in rows if r[3]=='CHƯA CÓ ẢNH'])
