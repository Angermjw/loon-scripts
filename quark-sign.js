const raw = $persistentStore.read('quark_sign_qs') || $persistentStore.read('quark_sign_params');
function fmt(bytes){ if(!bytes) return ''; const gb=bytes/1024/1024/1024; return gb>=1?gb.toFixed(2)+' GB':Math.round(bytes/1024/1024)+' MB'; }
if(!raw){ $notification.post('夸克签到','还没有参数','打开夸克网盘签到页一次即可抓取'); $done(); }
else{
  const qs = raw.charAt(0)==='{' ? (()=>{const p=JSON.parse(raw);return `kps=${encodeURIComponent(p.kps)}&sign=${encodeURIComponent(p.sign)}&vcode=${encodeURIComponent(p.vcode)}`;})() : raw;
  const headers = {'Content-Type':'application/json','User-Agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Quark/10.0'};
  function report(title, rewardBytes){
    $httpClient.get({url:`https://drive-m.quark.cn/1/clouddrive/capacity/growth/info?${qs}`,headers},(e,r,d)=>{
      let info={}; try{info=JSON.parse(d);}catch(_){}
      const data=info.data||{}; const cap=data.cap_sign||{};
      const days = cap.sign_progress!=null?cap.sign_progress:'';
      const total = fmt(data.total_capacity);
      const parts=[];
      if(rewardBytes) parts.push(`本次 +${fmt(rewardBytes)}`);
      if(days!=='') parts.push(`已连签 ${days} 天`);
      if(total) parts.push(`总容量 ${total}`);
      $notification.post('夸克签到', title, parts.join(' · '));
      $done();
    });
  }
  $httpClient.get({url:`https://drive-m.quark.cn/1/clouddrive/capacity/growth/info?${qs}`,headers},(e,r,d)=>{
    let info={}; try{info=JSON.parse(d);}catch(_){}
    const cap = info.data && info.data.cap_sign;
    if(cap && cap.sign_daily){ report('今天已经签过了', 0); return; }
    $httpClient.post({url:`https://drive-m.quark.cn/1/clouddrive/capacity/growth/sign?${qs}`,headers,body:JSON.stringify({sign_cyclic:true})},(e2,r2,d2)=>{
      let res={}; try{res=JSON.parse(d2);}catch(_){}
      if(res.code===0 || res.status===200){
        report('签到成功', res.data && res.data.sign_daily_reward);
      }else{
        $notification.post('夸克签到失败', res.message||e2||'未知错误','打开夸克签到页刷新参数后重试');
        $done();
      }
    });
  });
}
