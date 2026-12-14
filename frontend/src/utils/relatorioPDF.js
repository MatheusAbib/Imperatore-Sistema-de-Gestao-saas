import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';

const cor = { marca: [184,90,58], texto: [44,44,44], cinza: [105,105,105], fundo: [247,245,242], borda: [225,221,216] };
const texto = v => v === null || v === undefined || v === '' ? '—' : String(v);
export const decimal = (v, casas=2) => v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? '—' : Number(v).toLocaleString('pt-BR',{maximumFractionDigits:casas,minimumFractionDigits:0});
export const moeda = (v, casas=2) => v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? '—' : Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:casas,maximumFractionDigits:casas});
export const dataBR = v => { if (!v) return '—'; const m=String(v).match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : texto(v); };
const carregarLogo = () => new Promise(resolve => {
    const img = new Image();
    const timer = setTimeout(()=>resolve(null),2500);
    img.onload=()=>{clearTimeout(timer);resolve(img);};
    img.onerror=()=>{clearTimeout(timer);resolve(null);};
    img.src='/crown.png';
});

export async function gerarRelatorioPDF({titulo,usuario,estabelecimento,periodo,secoes}) {
    const logo=await carregarLogo();
    const doc=new jsPDF({orientation:secoes.some(s=>(s.colunas?.length||0)>=6)?'landscape':'portrait',unit:'mm',format:'a4'});
    const w=doc.internal.pageSize.getWidth(), h=doc.internal.pageSize.getHeight(), m=15, largura=w-2*m, limite=h-20;
    const agora=new Date();
    let y=32;
    const fonte=(size=10,bold=false,color=cor.texto)=>{doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);doc.setTextColor(...color);};
    const pagina=()=>{doc.addPage();y=32;};
    const garantir=altura=>{if(y+altura>limite)pagina();};
    const paragrafo=(v,size=10,color=cor.texto,bold=false)=>{
        fonte(size,bold,color);
        const linhas=doc.splitTextToSize(texto(v),largura);
        const passo=size*0.43;
        linhas.forEach(l=>{garantir(passo);fonte(size,bold,color);doc.text(l,m,y);y+=passo;});
        y+=2;
    };
    doc.setProperties({title:titulo,author:'Imperatore',subject:'Relatório gerencial'});
    paragrafo(titulo,22,cor.texto,true);
    paragrafo(`Estabelecimento: ${texto(estabelecimento || (usuario?.estabelecimento_id ? 'ID '+usuario.estabelecimento_id : 'Não informado'))}`,10);
    paragrafo(`Período: ${texto(periodo)}`,10);
    paragrafo(`Emitido por: ${texto(usuario?.nome)}${usuario?.perfil?' | '+usuario.perfil:''}`,10);
    y+=4;
    secoes.forEach((s,i)=>{
        garantir(32);
        paragrafo(`${String(i+1).padStart(2,'0')}. ${s.titulo}`,14,cor.marca,true);
        if(s.indicadores?.length){
            const cols=Math.min(3,s.indicadores.length), gap=3, cw=(largura-(cols-1)*gap)/cols;
            for(let j=0;j<s.indicadores.length;j+=cols){
                const grupo=s.indicadores.slice(j,j+cols);
                const itens=grupo.map(([k,v])=>{fonte(9,false,cor.cinza);const labels=doc.splitTextToSize(texto(k),cw-8);fonte(15,true);const valores=doc.splitTextToSize(texto(v),cw-8);return {labels,valores};});
                const altura=Math.max(24,...itens.map(t=>10+t.labels.length*4+t.valores.length*6));
                garantir(altura+3);
                const posicaoY=y; itens.forEach((t,k)=>{const x=m+k*(cw+gap);doc.setFillColor(...cor.fundo);doc.setDrawColor(...cor.borda);doc.roundedRect(x,posicaoY,cw,altura,1,1,'FD');fonte(9,false,cor.cinza);doc.text(t.labels,x+4,posicaoY+6);fonte(15,true);doc.text(t.valores,x+4,posicaoY+8+t.labels.length*4);});
                y+=altura+3;
            }
        }
        if(s.colunas){
            paragrafo(`${s.linhas.length.toLocaleString('pt-BR')} registro(s)`,9,cor.cinza);
            if(s.linhas.length){
                garantir(20);
                const columnStyles={};s.colunas.forEach((c,k)=>{if(/preço|custo|margem|lucro|faturamento|quantidade|^usuários$|^comandas/i.test(c))columnStyles[k]={halign:'right'};});
                autoTable(doc,{startY:y,head:[s.colunas],body:s.linhas.map(r=>r.map(texto)),margin:{top:32,bottom:20,left:m,right:m},theme:'grid',showHead:'everyPage',rowPageBreak:'avoid',styles:{font:'helvetica',fontSize:9,cellPadding:3,overflow:'linebreak',textColor:cor.texto,lineColor:cor.borda,lineWidth:0.12,valign:'middle'},headStyles:{fillColor:cor.texto,textColor:255,fontStyle:'bold'},alternateRowStyles:{fillColor:cor.fundo},columnStyles});
                y=doc.lastAutoTable.finalY+6;
            }else paragrafo('Nenhum registro disponível.',10,cor.cinza);
        }
        if(s.nota)paragrafo(s.nota,9,cor.cinza);
        y+=6;
    });
    const total=doc.getNumberOfPages();
    for(let p=1;p<=total;p++){
        doc.setPage(p);
        let x=m;
        if(logo){try{const ratio=logo.naturalWidth/logo.naturalHeight;const lw=Math.min(12,10*ratio);doc.addImage(logo,'PNG',m,8,lw,lw/ratio);x+=lw+3;}catch{}}
        fonte(17,true);doc.text('IMPERATORE',x,14);
        fonte(8,false,cor.cinza);doc.text('Sistema de Gestão de Estabelecimentos',x,19);
        doc.text(agora.toLocaleString('pt-BR'),w-m,14,{align:'right'});
        doc.setDrawColor(...cor.marca);doc.setLineWidth(0.7);doc.line(m,24,w-m,24);
        doc.setDrawColor(...cor.borda);doc.setLineWidth(0.2);doc.line(m,h-15,w-m,h-15);
        fonte(8,false,cor.cinza);doc.text('Imperatore | Relatório gerencial',m,h-9);doc.text(`Página ${p} de ${total}`,w-m,h-9,{align:'right'});
    }
    const nome=titulo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    doc.save(`imperatore-${nome}-${agora.toLocaleDateString('sv-SE')}.pdf`);
}

