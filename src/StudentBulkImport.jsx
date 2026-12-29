import React, { useMemo, useState } from 'react';

const HEADERS = [
  'Nama santri','Jenis kelamin','Tempat lahir','Tanggal lahir','Jenjang',
  'Tanggal bergabung','Tahun masuk MQKU','Kelas','Nama wali','WhatsApp wali',
  'Nama ayah','WhatsApp ayah','Nama ibu','WhatsApp ibu','Alamat','Catatan'
];
const LEVELS = ['Iqro','Pra Qur’an','Qiroatul Qur’an','Pra Tahfizh','Tahfizh'];
const norm = value => String(value ?? '').trim().toLocaleLowerCase('id-ID');
const phone = value => String(value ?? '').trim().replace(/[\s().-]/g, '');
const validDate = value => {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y,m,d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y,m-1,d));
  return date.getUTCFullYear()===y && date.getUTCMonth()===m-1 && date.getUTCDate()===d;
};
function parseDate(value) {
  const raw=String(value ?? '').trim();
  if (!raw) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const match=raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  return match ? match[3]+'-'+match[2].padStart(2,'0')+'-'+match[1].padStart(2,'0') : raw;
}
function parseCsv(input) {
  const source=String(input ?? '').replace(/^\uFEFF/,'');
  const first=source.split(/\r?\n/,1)[0] ?? '';
  const delimiter=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':',';
  const rows=[]; let row=[],cell='',quoted=false;
  for(let i=0;i<source.length;i++){
    const char=source[i];
    if(char==='"' && quoted && source[i+1]==='"'){cell+='"';i++;}
    else if(char==='"') quoted=!quoted;
    else if(char===delimiter && !quoted){row.push(cell);cell='';}
    else if((char==='\n'||char==='\r')&&!quoted){
      if(char==='\r'&&source[i+1]==='\n')i++;
      row.push(cell);if(row.some(v=>String(v).trim()))rows.push(row);
      row=[];cell='';
    } else cell+=char;
  }
  row.push(cell);if(row.some(v=>String(v).trim()))rows.push(row);
  if(rows.length<2)return [];
  const keys=rows[0].map(v=>norm(v));
  const missing=HEADERS.filter(h=>!keys.includes(norm(h)));
  if(missing.length) throw new Error('Kolom template tidak lengkap: '+missing.join(', '));
  return rows.slice(1).map(values=>Object.fromEntries(HEADERS.map(h=>{
    const index=keys.indexOf(norm(h));return [h,String(values[index]??'').trim()];
  })));
}
function csvCell(value){return '"'+String(value??'').replace(/"/g,'""')+'"';}

export default function StudentBulkImport({supabase,institutionId,classes=[],students=[],onImported,onError,onNotice}) {
  const [rows,setRows]=useState([]);
  const [fileName,setFileName]=useState('');
  const [busy,setBusy]=useState(false);
  const [report,setReport]=useState(null);
  const validCount=useMemo(()=>rows.filter(row=>row.errors.length===0).length,[rows]);
  const issueCount=rows.length-validCount;

  function downloadTemplate(){
    const example=['Contoh: Ahmad bin Ali','Laki-laki','Tanjung Selor','2018-05-20','Iqro',new Date().toISOString().slice(0,10),String(new Date().getFullYear()),'Nama kelas (opsional)','Nama wali','081234567890','Nama ayah','081234567890','Nama ibu','081234567890','Alamat lengkap','Catatan'];
    const csv='\uFEFF'+[HEADERS,example].map(line=>line.map(csvCell).join(';')).join('\r\n');
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    const url=URL.createObjectURL(blob);const anchor=document.createElement('a');
    anchor.href=url;anchor.download='Template-Impor-Santri-MQKU.csv';
    document.body.appendChild(anchor);anchor.click();anchor.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  async function previewFile(file){
    setRows([]);setReport(null);setFileName('');
    if(!file)return;
    if(!/\.csv$/i.test(file.name)){onError?.('Pilih file CSV UTF-8 hasil penyimpanan dari Excel.');return;}
    try{
      const parsed=parseCsv(await file.text());
      if(!parsed.length)throw new Error('Belum ada baris data santri.');
      const existingNameMap=new Map();
      const existingPhones=new Map();
      students.forEach(student=>{
        const key=norm(student.full_name);
        if(key)existingNameMap.set(key,student);
        [student.father_whatsapp,student.mother_whatsapp,student.guardian_phone].filter(Boolean).forEach(value=>{
          const cleaned=phone(value);if(cleaned)existingPhones.set(cleaned,student);
        });
      });
      const batchNames=new Set();
      const batchPhones=new Set();
      const preview=parsed.map((raw,index)=>{
        const name=String(raw['Nama santri']||'').trim();
        const genderInput=norm(raw['Jenis kelamin']);
        const gender=['l','laki-laki','laki laki','putra','male'].includes(genderInput)?'L':
          ['p','perempuan','putri','female'].includes(genderInput)?'P':'';
        const levelInput=norm(raw['Jenjang']);
        const aliases={'pra-qur’an':'Pra Qur’an','pra-quran':'Pra Qur’an','pra quran':'Pra Qur’an','pra qur’an':'Pra Qur’an','qiroatul quran':'Qiroatul Qur’an','qiraatul quran':'Qiroatul Qur’an'};
        const level=LEVELS.find(item=>norm(item)===levelInput)||aliases[levelInput]||'';
        const joined=parseDate(raw['Tanggal bergabung']);
        const birth=parseDate(raw['Tanggal lahir']);
        const year=Number(raw['Tahun masuk MQKU']||joined.slice(0,4));
        const fatherPhone=phone(raw['WhatsApp ayah']);
        const motherPhone=phone(raw['WhatsApp ibu']);
        const guardianPhone=phone(raw['WhatsApp wali']);
        const className=String(raw['Kelas']||'').trim();
        const classRow=className?classes.find(item=>norm(item.name)===norm(className)&&item.active!==false&&item.gender===gender&&(item.level===level||(level==='Pra Qur’an'&&item.level==='Pra-Qur’an'))):null;
        const errors=[];const warnings=[];
        if(!name)errors.push('Nama santri wajib diisi');
        if(!gender)errors.push('Jenis kelamin tidak valid');
        if(!level)errors.push('Jenjang tidak dikenali');
        if(!joined||!validDate(joined))errors.push('Tanggal bergabung wajib YYYY-MM-DD');
        if(birth&&!validDate(birth))errors.push('Tanggal lahir tidak valid');
        if(birth&&birth>new Date().toISOString().slice(0,10))errors.push('Tanggal lahir di masa depan');
        if(!Number.isInteger(year)||year<2000||year>2100)errors.push('Tahun masuk tidak valid');
        [fatherPhone,motherPhone,guardianPhone].filter(Boolean).forEach(value=>{
          if(!/^\+?\d{8,15}$/.test(value))errors.push('Nomor WhatsApp harus 8–15 digit');
        });
        if(className&&!classRow)errors.push('Kelas tidak aktif/tidak cocok dengan jenjang dan gender');
        if(name&&existingNameMap.has(norm(name)))warnings.push('Nama mirip data yang sudah ada');
        if(name&&batchNames.has(norm(name)))warnings.push('Nama berulang dalam file');
        const allPhones=[fatherPhone,motherPhone,guardianPhone].filter(Boolean);
        if(allPhones.some(value=>existingPhones.has(value)))warnings.push('Nomor WhatsApp pernah dipakai pada data lain (mungkin nomor wali bersama)');
        if(allPhones.some(value=>batchPhones.has(value)))warnings.push('Nomor WhatsApp berulang dalam file');
        batchNames.add(norm(name));allPhones.forEach(value=>batchPhones.add(value));
        return {
          rowNumber:index+2,name,gender,level,joined,birth,year,classId:classRow?.id||'',
          className,birthPlace:String(raw['Tempat lahir']||'').trim(),
          guardianName:String(raw['Nama wali']||'').trim(),guardianPhone,
          fatherName:String(raw['Nama ayah']||'').trim(),fatherPhone,
          motherName:String(raw['Nama ibu']||'').trim(),motherPhone,
          address:String(raw['Alamat']||'').trim(),notes:String(raw['Catatan']||'').trim(),
          errors,warnings
        };
      });
      setRows(preview);setFileName(file.name);
      onNotice?.('Pratinjau selesai: '+preview.length+' baris diperiksa.');
    }catch(error){onError?.('File tidak dapat dibaca: '+(error?.message||String(error)));}
  }

  async function importRows(){
    const ready=rows.filter(row=>row.errors.length===0);
    if(!ready.length){onError?.('Tidak ada baris valid untuk diimpor.');return;}
    const warnings=ready.reduce((total,row)=>total+row.warnings.length,0);
    const confirmed=window.confirm(
      'Simpan '+ready.length+' santri valid?'+
      (issueCount?'\\n'+issueCount+' baris dengan kesalahan akan dilewati.':'')+
      (warnings?'\\nAda '+warnings+' peringatan kemungkinan data ganda. Pastikan bukan santri yang sama.':'')+
      '\\nNomor induk dibuat otomatis oleh sistem.'
    );
    if(!confirmed)return;
    setBusy(true);onError?.('');onNotice?.('');
    let success=0;const failures=[];
    try{
      for(const row of ready){
        try{
          const {data:number,error:rpcError}=await supabase.rpc('create_academic_student',{
            p_institution_id:institutionId,p_full_name:row.name,p_gender:row.gender,
            p_level:row.level,p_entry_year:row.year,p_birth_place:row.birthPlace||null,
            p_birth_date:row.birth||null,p_address:row.address||null,
            p_father_name:row.fatherName||null,p_father_whatsapp:row.fatherPhone||null,
            p_mother_name:row.motherName||null,p_mother_whatsapp:row.motherPhone||null,
            p_class_id:row.classId||null
          });
          if(rpcError)throw rpcError;
          const {error:updateError}=await supabase.from('academic_students').update({
            joined_date:row.joined,guardian_name:row.guardianName||null,
            guardian_phone:row.guardianPhone||null,notes:row.notes||null
          }).eq('institution_id',institutionId).eq('student_number',number);
          if(updateError)throw updateError;
          success++;
        }catch(error){failures.push('Baris '+row.rowNumber+' ('+row.name+'): '+(error?.message||String(error)));}
      }
      setReport({success,skipped:issueCount,failures});
      if(success){onNotice?.(success+' santri berhasil diimpor.');await onImported?.();}
      if(failures.length)onError?.(failures.slice(0,8).join('\n')+(failures.length>8?'\nDan '+(failures.length-8)+' kesalahan lainnya.':''));
    }finally{setBusy(false);}
  }

  const button={border:0,borderRadius:9,padding:'10px 13px',background:'#edf4ee',color:'#28583d',border:'1px solid #d5e4d8',fontWeight:700,cursor:'pointer'};
  return <section style={{margin:'12px 0 18px',padding:14,border:'1px solid #d7e6da',borderRadius:12,background:'#f7fbf7'}}>
    <div style={{fontWeight:800,color:'#28583d'}}>Impor banyak data santri</div>
    <p style={{fontSize:12,color:'#68796d',margin:'5px 0 10px',lineHeight:1.5}}>
      Unduh template, isi di Excel (satu santri per baris), lalu simpan sebagai CSV UTF-8. Unggah untuk memeriksa data sebelum disimpan. Nomor induk dibuat otomatis.
    </p>
    <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}>
      <button type="button" style={button} onClick={downloadTemplate}>Unduh Template Excel/CSV</button>
      <label style={{...button,display:'inline-flex',alignItems:'center',cursor:'pointer'}}>
        Pilih File CSV
        <input type="file" accept=".csv,text/csv" style={{display:'none'}} disabled={busy} onChange={event=>previewFile(event.target.files?.[0])}/>
      </label>
    </div>
    {fileName&&<div style={{fontSize:12,marginTop:8,color:'#52685a'}}>File: {fileName}</div>}
    {!!rows.length&&<div style={{marginTop:12}}>
      <div style={{fontSize:13,fontWeight:700,marginBottom:7}}>
        Pratinjau: {rows.length} baris · {validCount} valid · {issueCount} perlu diperbaiki
      </div>
      <div style={{maxHeight:320,overflow:'auto',border:'1px solid #dce8df',borderRadius:9,background:'#fff'}}>
        <table style={{width:'100%',borderCollapse:'collapse',fontSize:11}}>
          <thead><tr>{['Baris','Nama','Jenjang','Kelas','Pemeriksaan'].map(label=><th key={label} style={{padding:8,textAlign:'left',background:'#edf4ee',position:'sticky',top:0}}>{label}</th>)}</tr></thead>
          <tbody>{rows.map(row=><tr key={row.rowNumber} style={{borderTop:'1px solid #e8eee9'}}>
            <td style={{padding:8,verticalAlign:'top'}}>{row.rowNumber}</td>
            <td style={{padding:8,verticalAlign:'top'}}>{row.name||'—'}</td>
            <td style={{padding:8,verticalAlign:'top'}}>{row.level||'—'}</td>
            <td style={{padding:8,verticalAlign:'top'}}>{row.className||'—'}</td>
            <td style={{padding:8,color:row.errors.length?'#a4473f':row.warnings.length?'#9a6a17':'#247447'}}>
              {row.errors.length?row.errors.join('; '):row.warnings.length?row.warnings.join('; '):'Valid'}
            </td>
          </tr>)}</tbody>
        </table>
      </div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:10}}>
        <button type="button" style={{...button,background:'#246b48',color:'#fff',border:0}} disabled={busy||validCount===0} onClick={importRows}>{busy?'Sedang mengimpor…':'Konfirmasi & Impor '+validCount+' Santri'}</button>
        <button type="button" style={button} disabled={busy} onClick={()=>{setRows([]);setFileName('');setReport(null);}}>Bersihkan</button>
      </div>
    </div>}
    {report&&<div style={{fontSize:12,marginTop:10,color:'#28583d'}}>Berhasil: {report.success} · Dilewati karena kesalahan: {report.skipped} · Gagal disimpan: {report.failures.length}</div>}
  </section>;
}
