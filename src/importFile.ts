import Papa from 'papaparse';
import {parseCsv,type Quote,type Tag} from './domain';
export type ImportWorkbook={sheets:{name:string;csv?:string;rows?:string[][]}[]};
export async function validateXlsxArchive(bytes:Uint8Array){
 if(bytes.length<22)throw new Error('올바른 XLSX 파일을 선택해 주세요.');
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let end=-1;
 for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){end=i;break;}
 if(end<0)throw new Error('올바른 XLSX 파일을 선택해 주세요.');
 const entries=view.getUint16(end+10,true),offset=view.getUint32(end+16,true);if(entries>512||entries===65535||offset===0xffffffff)throw new Error('XLSX 파일이 너무 복잡해요. 필요한 시트만 남겨 주세요.');
 let at=offset,total=0;const decoder=new TextDecoder();let workbook=false;
 for(let i=0;i<entries;i++){
  if(at+46>bytes.length||view.getUint32(at,true)!==0x02014b50)throw new Error('손상된 XLSX 파일이에요.');
  const flags=view.getUint16(at+8,true),compressed=view.getUint32(at+20,true),size=view.getUint32(at+24,true),length=view.getUint16(at+28,true),extra=view.getUint16(at+30,true),comment=view.getUint16(at+32,true);
  const path=decoder.decode(bytes.subarray(at+46,at+46+length));if(path==='xl/workbook.xml')workbook=true;
  if(flags&1||path.includes('..')||path.startsWith('/')||path.includes('\\')||/vbaProject|externalLinks/i.test(path))throw new Error('암호·매크로·외부 연결 없는 XLSX 파일을 사용해 주세요.');
  total+=size;if(total>20*1024*1024||size>10*1024*1024||(size>1024*1024&&size/Math.max(1,compressed)>200))throw new Error('압축을 푼 XLSX 데이터가 너무 커요. 파일을 나눠 주세요.');
  at+=46+length+extra+comment;
 }
 if(!workbook)throw new Error('올바른 XLSX 파일을 선택해 주세요.');
 const {unzipSync,strFromU8}=await import('fflate');
 const xml=unzipSync(bytes,{filter:entry=>/\.(xml|rels)$/i.test(entry.name)});
 for(const content of Object.values(xml)){const text=strFromU8(content);if(/<!DOCTYPE|<!ENTITY|<(?:[\w]+:)?f(?:\s|>)/i.test(text))throw new Error('수식 없는 값 전용 XLSX 파일을 사용해 주세요.');}
}
export async function openImportFile(file:File):Promise<ImportWorkbook>{
 if(file.size>5*1024*1024)throw new Error('5MB 이하의 CSV/XLSX 파일을 선택해 주세요.');
 if(/\.csv$/i.test(file.name))return {sheets:[{name:file.name,csv:await file.text()}]};
 if(!/\.xlsx$/i.test(file.name))throw new Error('CSV 또는 XLSX 파일만 가져올 수 있어요.');
 const buffer=await file.arrayBuffer();await validateXlsxArchive(new Uint8Array(buffer));
 try{const {default:readWorkbook}=await import('read-excel-file/universal');const sheets=await readWorkbook(buffer);if(!sheets.length)throw new Error('empty');return {sheets:sheets.map(sheet=>({name:sheet.sheet,rows:sheet.data.map(row=>row.map(cell=>cell===null?'':String(cell)))}))};}catch{throw new Error('XLSX 파일을 읽지 못했어요. 파일 형식을 확인해 주세요.');}
}
export function previewImportSheet(book:ImportWorkbook,index:number,quotes:Quote[],tags:Tag[]){
 const sheet=book.sheets[index];if(!sheet)throw new Error('시트를 선택해 주세요.');
 const rows=parseCsv(sheet.csv??Papa.unparse(sheet.rows||[]),quotes,tags);
 if(rows.length>2000)throw new Error('한 파일은 2,000행 이내로 나눠 주세요.');return rows;
}
