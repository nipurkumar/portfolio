export const sources=[
 {label:'Training USB A',id:'DEMO-A',format:'FAT32',capacity:'31 GB nominal'},
 {label:'Training USB B',id:'DEMO-B',format:'FAT32',capacity:'31 GB nominal'},
] as const;
export const sampleFiles=[
 {name:'Quarterly brief.txt',folder:'Documents',status:'Allocated',modified:'09:22',body:'Synthetic quarterly brief. Training record only.'},
 {name:'Project summary.txt',folder:'Documents',status:'Allocated',modified:'10:14',body:'Synthetic project summary. Training record only.'},
 {name:'Budget notes.txt',folder:'Finance',status:'Allocated',modified:'10:42',body:'Synthetic budget notes. Training record only.'},
 {name:'TMP entry',folder:'Unallocated',status:'Deleted entry',modified:'Unavailable',body:''},
 {name:'Orphaned cluster',folder:'Unallocated',status:'Orphaned artefact',modified:'Unavailable',body:''},
] as const;
export const timeline=[
 {phase:'Examination',when:'14 Nov · 17:36:02 IST',event:'Interactive logon recorded in the earlier Windows analysis. Original EVTX unavailable.'},
 {phase:'Examination',when:'14 Nov · 17:38:42–46 IST',event:'Process creation recorded in earlier Windows notes. Command-line fields were blank.'},
 {phase:'Examination',when:'14 Nov · 17:43:57 IST',event:'FAT32 metadata lists this creation time for all three synthetic documents.'},
 {phase:'Examination',when:'14 Nov · 17:44:20 IST',event:'User-created simulation log gives this transfer time. It is a scenario record.'},
 {phase:'Custody',when:'14 Nov · 18:57:08 IST',event:'FTK Imager physical acquisition started.'},
 {phase:'Custody',when:'14 Nov · 19:19:35 IST',event:'Acquisition completed with 18 E01 segments.'},
 {phase:'Integrity',when:'14 Nov · 19:22:42 IST',event:'FTK Imager reported matching MD5 and SHA-1 acquisition verification.'},
 {phase:'Integrity',when:'Subsequent examination',event:'EWF verification succeeded. All 18 individual segment SHA-256 values matched across Windows and Kali.'},
] as const;
export const custody=[
 ['14 Nov · Before 18:57 IST','Removable USB identified as the physical evidence source.'],
 ['14 Nov · 18:57:08–19:19:35 IST','FTK Imager acquired the source into 18 E01 segments.'],
 ['14 Nov · 19:22:42 IST','Acquisition verification completed with matching MD5 and SHA-1 values.'],
 ['Subsequent examination','The image was examined on Kali. EWF verification succeeded and the Windows and Kali segment SHA-256 values matched.'],
 ['After initial Windows analysis','Original Windows case folders were lost. The exported event log was not recovered.'],
] as const;
export const segmentCount=18;
export function segmentSample(source:number,segment:number,altered:boolean){
 const id=sources[source].id;
 const expected=`Portfolio training acquisition | ${id} | sample segment ${segment+1} of ${segmentCount}\n`;
 return {expected,observed:altered?expected+'Modified training sample\n':expected};
}
