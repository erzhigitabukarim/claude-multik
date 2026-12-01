// Браузерді табады: Google Chrome → Playwright → жүйедегі chromium → @sparticuz/chromium
import fs from 'fs';import {chromium} from 'playwright';
export async function findBrowser(){const c=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'];
 for(const d of ['/opt/pw-browsers',process.env.PLAYWRIGHT_BROWSERS_PATH].filter(Boolean))if(fs.existsSync(d))for(const x of fs.readdirSync(d).filter(x=>/^chromium-\d/.test(x)))for(const s of ['chrome-linux','chrome-linux64'])c.push(`${d}/${x}/${s}/chrome`);
 try{c.push(chromium.executablePath());}catch{}
 for(const p of c)if(p&&fs.existsSync(p))return p;
 try{return await (await import('@sparticuz/chromium')).default.executablePath();}catch{}
 return null;}
if(process.argv[2]==='check'){const p=await findBrowser();console.log(p?'Браузер: '+p:'Браузер жоқ');process.exit(p?0:1);}
