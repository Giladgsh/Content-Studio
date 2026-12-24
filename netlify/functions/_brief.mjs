const SOURCE_LIBRARY = [
  { id: 'finextra', name: 'Finextra', url: 'https://www.finextra.com/rss/headlines.aspx', type: 'rss', sourceType: 'media', priority: 'primary', categories: ['Fintech', 'CASP/VASP', 'Investment'] },
  { id: 'paymentsjournal', name: 'PaymentsJournal', url: 'https://www.paymentsjournal.com/feed/', type: 'rss', sourceType: 'media', priority: 'secondary', categories: ['Fintech', 'CASP/VASP'] },
  { id: 'the-paypers', name: 'The Paypers', url: 'https://thepaypers.com/rss', type: 'rss', sourceType: 'media', priority: 'primary', categories: ['Fintech', 'CASP/VASP'] },

  { id: 'eba', name: 'European Banking Authority', url: 'https://www.eba.europa.eu/rss.xml', type: 'rss', sourceType: 'official_regulator', priority: 'primary', categories: ['Fintech', 'CASP/VASP'] },
  { id: 'esma', name: 'ESMA', url: 'https://www.esma.europa.eu/rss.xml', type: 'rss', sourceType: 'official_regulator', priority: 'primary', categories: ['CASP/VASP', 'Investment'] },
  { id: 'fca', name: 'UK FCA', url: 'https://www.fca.org.uk/news/rss.xml', type: 'rss', sourceType: 'official_regulator', priority: 'primary', categories: ['Fintech', 'CASP/VASP', 'Investment'] },

  { id: 'igb', name: 'iGaming Business (IGB)', url: 'https://www.igamingbusiness.com/feed/', type: 'rss', sourceType: 'media', priority: 'primary', categories: ['iGaming'] },
  { id: 'next-io', name: 'Next.io', url: 'https://next.io/feed/', type: 'rss', sourceType: 'media', priority: 'primary', categories: ['iGaming'] },
  { id: 'next-io-news', name: 'Next.io News', url: 'https://next.io/news/', type: 'html', sourceType: 'media', priority: 'secondary', categories: ['iGaming'] },
  { id: 'sbc-news', name: 'SBC News', url: 'https://www.sbcnews.co.uk/feed/', type: 'rss', sourceType: 'media', priority: 'primary', categories: ['iGaming'] },
  { id: 'yogonet', name: 'Yogonet', url: 'https://www.yogonet.com/international/rss/last_news', type: 'rss', sourceType: 'media', priority: 'secondary', categories: ['iGaming'] },
  { id: 'calvinayre', name: 'CalvinAyre', url: 'https://calvinayre.com/feed/', type: 'rss', sourceType: 'media', priority: 'secondary', categories: ['iGaming'] },
  { id: 'gambling-news', name: 'GamblingNews.com', url: 'https://www.gamblingnews.com/feed/', type: 'rss', sourceType: 'media', priority: 'secondary', categories: ['iGaming'] },
  { id: 'igaming-org', name: 'iGaming.org', url: 'https://igaming.org/news/feed/', type: 'rss', sourceType: 'media', priority: 'secondary', categories: ['iGaming'] },
  { id: 'gambling-compliance', name: 'GamblingCompliance', url: 'https://gamblingcompliance.com/feed', type: 'rss', sourceType: 'official_regulator', priority: 'primary', categories: ['iGaming'] },

  { id: 'obtained-blog', name: 'Obtained.com Blog', url: 'https://obtained.com/blog/feed/', type: 'rss', sourceType: 'internal_client', priority: 'watch_only', categories: ['Fintech', 'CASP/VASP', 'iGaming', 'Investment'] },
  { id: 'obtained-blog-alt', name: 'Obtained.com Blog (alt)', url: 'https://obtained.com/feed/', type: 'rss', sourceType: 'internal_client', priority: 'watch_only', categories: ['Fintech', 'CASP/VASP', 'iGaming', 'Investment'] },
];

function parseRSS(xml, maxItems = 15) {
  const items = [];
  // Match <item> or <entry> blocks
  const itemRegex = /<item[\s>]([\s\S]*?)<\/item>|<entry[\s>]([\s\S]*?)<\/entry>/gi;
  let match;
  while ((match = itemRegex.exec(xml)) !== null && items.length < maxItems) {
    const block = match[1] || match[2] || '';
    const title = (block.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1] || '';
    const link = (block.match(/<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/) || [])[1] ||
                 (block.match(/<link[^>]*href="([^"]*)"/) || [])[1] || '';
    const pubDate = (block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/) || [])[1] ||
                    (block.match(/<published[^>]*>([\s\S]*?)<\/published>/) || [])[1] ||
                    (block.match(/<updated[^>]*>([\s\S]*?)<\/updated>/) || [])[1] || '';
    const desc = (block.match(/<description[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/) || [])[1] ||
                 (block.match(/<summary[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/summary>/) || [])[1] || '';
    // Strip HTML from description
    const cleanDesc = desc.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim().slice(0, 200);
    const cleanTitle = title.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
    if (cleanTitle) {
      items.push({ title: cleanTitle, link: link.trim(), date: pubDate.trim(), snippet: cleanDesc });
    }
  }
  return items;
}

export async function readBrief(urls=[]){
 const last=Date.now(),seen=new Set(),stories=[]
 const checks=await Promise.all(SOURCE_LIBRARY.filter(s=>urls.includes(s.url)&&s.type==='rss'&&s.sourceType!=='internal_client').map(async ({name,url})=>{
  try{
   const r=await fetch(url,{signal:AbortSignal.timeout(6500),redirect:'error'})
   if(!r.ok)return {name,url,status:'HTTP '+r.status}
   const items=parseRSS(await r.text())
   let count=0
   for(const x of items){
    const ts=Date.parse(x.date)
    if(!Number.isFinite(ts)||ts<last-7*86400000||ts>last||!/^https:\/\//i.test(x.link))continue
    const key=x.title.trim().toLowerCase()
    if(seen.has(key))continue
    seen.add(key);count++;stories.push({...x,source:name})
   }
   return {name,url,status:count?count+' recent':items.length?'No new dated items':'Feed empty or unreadable'}
  }catch{return {name,url,status:'Unavailable'}}
 }))
 return {checks,stories:stories.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)),last}
}
