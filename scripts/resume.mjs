// A compact, selectable-text PDF without external fonts or runtime dependencies.
export function makeResume({ name, email, phone, location, profiles, education, experience, projects }) {
  const lines=[];
  const ascii = value => value.normalize('NFKD').replace(/·/g,'|').replace(/[–—]/g,'-').replace(/[^\x20-\x7e]/g,'');
  const pdfString = value => ascii(value).replace(/[\\()]/g,'\\$&');
  function add(text, size=10, bold=false, gap=14) {
    const max=Math.floor(515/(size*.52));
    let line='';
    for(const word of ascii(text).split(/\s+/)) {
      if(line.length+word.length+1>max && line) {
        lines.push([line,size,bold,gap]);
        line=word;
      } else line+=(line?' ':'')+word;
    }
    lines.push([line,size,bold,gap]);
  }
  add(name,25,true,23);
  add('Cybersecurity | Digital Forensics | Software Engineering',12,true,18);
  add(`${location} | ${email} | ${phone}`);
  add(profiles.GitHub+' | '+profiles.LinkedIn,9,false,21);
  add('PROFESSIONAL SUMMARY',12,true,16);
  add('M.Tech Cyber Forensics student with project experience in SIEM, security monitoring, alert triage, incident investigation and digital evidence management.');
  add('EDUCATION',12,true,16);
  education.slice(0,2).forEach(([period,title,org,detail])=>{
    add(title,10,true,13);add(org,10,false,13);add(period+' | '+detail,10,false,17);
  });
  add('EXPERIENCE',12,true,16);
  experience.forEach(([period,title,org,detail])=>{
    add(title+' | '+org,10,true,13);add(period,10,false,13);add(detail,10,false,13);
  });
  add('SELECTED PROJECTS AND INVESTIGATIONS',12,true,17);
  projects.forEach(p=>add(p.name+' | '+p.title,10,false,14));
  add('TECHNICAL SKILLS',12,true,17);
  add('SIEM, Wazuh, Splunk, Sysmon, Wireshark, Sigma, MITRE ATT&CK, FTK Imager, Autopsy, Python, Bash, FastAPI, Next.js, Docker, SQL and AWS EC2.');
  add('TRAINING',12,true,16);
  add('SOC Analyst Level 1 & 2 Masterclass (Udemy) | Cybersecurity Job Simulation (Mastercard / Forage)');
  add('ACHIEVEMENTS',12,true,17);
  add('GATE 2026 qualified (score 326) | HackerRank 5-star Problem Solving | 300+ DSA problems solved');
  let y=790;
  const stream=lines.map(([text,size,bold,gap])=>{
    const command=`BT /F${bold?2:1} ${size} Tf 44 ${y} Td (${pdfString(text)}) Tj ET\n`;
    y-=gap;
    return command;
  }).join('');
  const objects=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`
  ];
  let output='%PDF-1.4\n';
  const offsets=objects.map((object,i)=>{
    const offset=Buffer.byteLength(output);
    output+=`${i+1} 0 obj\n${object}\nendobj\n`;
    return offset;
  });
  const start=Buffer.byteLength(output);
  output+=`xref\n0 7\n0000000000 65535 f \n${offsets.map(offset=>String(offset).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return Buffer.from(output);
}
