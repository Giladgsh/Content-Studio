// Fabricated readings for the interactive tour and the import template only.
;(function(root) {
  function example(brand,prior=false,secondary=false) {
    const at=prior?'2026-12-23T08:00:00Z':'2026-12-24T08:00:00Z'
    const a=secondary?'Merchant onboarding':'Payments advisory',b=secondary?'Operator licensing':'MiCA licensing'
    const ads=[
      {channel:'LinkedIn',set:'Founders',spend:960,forms:18},
      {channel:'LinkedIn',set:'Finance leads',spend:480,forms:8},
      {channel:'Meta',set:'Guide download',spend:720,forms:65},
      {channel:'Meta',set:'Book a call',spend:540,forms:16}
    ]
    const mapping=ads.map(({channel,set},i)=>({channel,set,offer:i===2?b:a}))
    const crm=[
      {channel:'LinkedIn',offer:a,contacts:24,sql:prior?5:8},
      {channel:'Meta',offer:b,contacts:50,sql:prior?1:2},
      {channel:'Meta',offer:a,contacts:14,sql:3}
    ]
    const totals=[
      {channel:'LinkedIn',spend:1440,forms:26,contacts:24,sql:prior?5:8},
      {channel:'Meta',spend:1260,forms:81,contacts:64,sql:prior?4:5}
    ]
    const deal=(id,offer,channel,owner,stage,value,last,next)=>({id,offer,channel,owner,stage,value,created:'2026-12-12',last,next})
    return {brand,at,from:'2026-12-01',to:'2026-12-22',currency:'EUR',ads,mapping,crm,totals,
      deals:[
        deal('D-108',a,'LinkedIn','Maya','open',24000,'2026-12-16',null),
        deal('D-112',a,'Meta','Noah','open',12000,'2026-12-20','2026-12-28'),
        deal('D-117',b,'Meta','Noah','lost',4000,'2026-12-18',null),
        ...prior?[]:[deal('D-126',a,'LinkedIn','Maya','open',18500,'2026-12-23','2026-12-29')]
      ],
      sdr:[{owner:'Maya',new:2,attempting:8,connected:11,qualified:5,other:2},{owner:'Noah',new:6,attempting:13,connected:7,qualified:4,other:2}],leadTotal:60,
      queries:[{term:secondary?'merchant payment onboarding':'EU payments licence timeline',page:'/guides/authorisation',position:14.6,impressions:1820,clicks:0},{term:'payment licence fees',page:'/fees',position:9,impressions:130,clicks:3}],
      social:[{page:'LinkedIn',followers:prior?3900:3940,goal:4500,posts:11,due:'2027-01-31'}],
      outreach:[{person:'Maya',invites:25,messages:12,replies:3,date:'2026-12-22'},{person:'Noah',invites:19,messages:15,replies:4,date:'2026-12-22'}],
      access:[...['Meta','LinkedIn','HubSpot','Search Console'].map(name=>({name,state:'Read',checked:at})),
        {name:'GetSales',state:'Unchecked',checked:null,fix:'Confirm the workspace and sender profiles before refreshing the outreach log.'}]
    }
  }
  if(typeof module==='object'&&module.exports)module.exports=example
  else root.briefExample=example
})(globalThis)
