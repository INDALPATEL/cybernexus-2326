export const CISA_CATALOG = 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'
export const CISA_FEED = 'https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json'
export const NVD = 'https://nvd.nist.gov/vuln/detail/'
const requiredKeys = ['cveID','vendorProject','product','vulnerabilityName','dateAdded','shortDescription','requiredAction','knownRansomwareCampaignUse'] as const
type Entry = Record<typeof requiredKeys[number],string>
export type Catalog = {catalogVersion:string;dateReleased:string;retrievedAt:string;vulnerabilities:Entry[]}
export const CACHE_KEY = 'cybernexus.kev.v1'
export const RECENT = 6 * 60 * 60 * 1000

export function normalizeCatalog(raw: unknown, retrievedAt?: string):Catalog {
  if (typeof raw !== 'object' || !raw) throw Error('Invalid catalog')
  const obj = raw as Record<string,unknown>
  if (typeof obj.catalogVersion !== 'string' || typeof obj.dateReleased !== 'string' || !Number.isFinite(Date.parse(obj.dateReleased)) || !Array.isArray(obj.vulnerabilities)) throw Error('Unexpected catalog format')
  if (!obj.vulnerabilities.length || obj.vulnerabilities.length > 50000) throw Error('Unexpected record count')
  const items = obj.vulnerabilities.map((record: Record<string,unknown>)=>{
    if (!record || requiredKeys.some(k=>typeof record[k] !== 'string') || !/^CVE-\d{4}-\d{4,}$/.test(String(record.cveID))) throw Error('Invalid vulnerability record')
    return Object.fromEntries(requiredKeys.map(k=>[k,record[k]])) as Entry
  })
  items.sort((a,b)=>b.dateAdded.localeCompare(a.dateAdded) || b.cveID.localeCompare(a.cveID))
  const at=retrievedAt || String(obj.retrievedAt)
  if (!Number.isFinite(Date.parse(at))) throw Error('Missing retrieval time')
  return {catalogVersion:obj.catalogVersion,dateReleased:obj.dateReleased,retrievedAt:at,vulnerabilities:items}
}

export function readCatalog():Catalog|null{
  try { const raw=localStorage.getItem(CACHE_KEY); return raw ? normalizeCatalog(JSON.parse(raw)) : null } catch { return null }
}

export async function getCatalog(url:string, bundled=false):Promise<Catalog>{
  const res=await fetch(url,{signal:AbortSignal.timeout(12000),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!res.ok) throw Error('Catalog request failed')
  const data=normalizeCatalog(await res.json(),bundled?undefined:new Date().toISOString())
  if(!bundled) try {localStorage.setItem(CACHE_KEY,JSON.stringify(data))} catch { /* The in-memory result remains available when storage is full. */ }
  return data
}

export type CveDetails={published:string;score:number|null;severity:string;version:string;remediation:string[]}
const nvdCache=new Map<string,{data:CveDetails,time:number}>()
let lastNvdRequest=0

export async function getCveDetails(id:string):Promise<CveDetails>{
  if(!/^CVE-\d{4}-\d{4,}$/.test(id)) throw Error('Invalid CVE identifier.')
  const cached=nvdCache.get(id)
  if(cached && Date.now()-cached.time < RECENT) return cached.data
  if(Date.now()-lastNvdRequest<6500) throw Error('Please wait seven seconds between NVD requests.')
  lastNvdRequest=Date.now()
  const response=await fetch('https://services.nvd.nist.gov/rest/json/cves/2.0?cveId='+encodeURIComponent(id),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)})
  if (!response.ok) throw Error('NVD is unavailable. Use the official record link below.')
  const cve=(await response.json()).vulnerabilities?.[0]?.cve
  if(cve?.id!==id || typeof cve.published!=='string') throw Error('NVD metadata is unavailable for this record.')
  const metrics=cve.metrics || {}
  const options=['cvssMetricV40','cvssMetricV31','cvssMetricV30','cvssMetricV2'].flatMap(key=>Array.isArray(metrics[key])?metrics[key]:[])
  const metric=options[0]
  const data:CveDetails={published:cve.published,score:metric?.cvssData?.baseScore ?? null,severity:metric?.cvssData?.baseSeverity || metric?.baseSeverity || '',version:metric?.cvssData?.version || '',remediation:(cve.references || []).filter((ref:{url:string;tags?:string[]})=>/^https:\/\//.test(ref.url)&&ref.tags?.some(tag=>tag==='Patch'||tag==='Vendor Advisory')).map((ref:{url:string})=>ref.url).slice(0,3)}
  nvdCache.set(id,{data,time:Date.now()})
  return data
}
