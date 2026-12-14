import React from 'react';
import '../../assets/css/Skeleton.css';

export function Skeleton({ width = '100%', height = 12, className = '' }) {
    return <span aria-hidden="true" className={`imp-sk ${className}`} style={{width, height}}/>;
}
export function SkeletonCard({ kind = 'metric', className = '', style }) {
    return <div className={`imp-sk-card ${className}`} style={style} aria-hidden="true">
        <div className="imp-sk-row"><Skeleton width={kind === 'metric' ? 38 : 24} height={kind === 'metric' ? 38 : 24}/><Skeleton width="58%"/></div>
        {kind === 'chart' ? <><div className="imp-sk-chart">{[42,70,53,91,65,80,48].map((h,i)=><Skeleton key={i} height={`${h}%`}/>)}</div><Skeleton width="55%"/></> : <><Skeleton width={kind === 'metric' ? 65 : '80%'} height={kind === 'metric' ? 28 : 17}/><Skeleton width="46%"/>{kind !== 'metric' && <div className="imp-sk-row"><Skeleton width="42%" height={34}/><Skeleton width="42%" height={34}/></div>}</>}
    </div>;
}
export function SkeletonTable({ columns = 6, rows = 5 }) {
    return <div className="imp-sk-table" role="status" aria-label="Carregando tabela"><div aria-hidden="true" className="imp-sk-table-inner" style={{minWidth:columns*72}}>{Array.from({length:rows+1},(_,i)=><div key={i} className={`imp-sk-tr ${i===0?'imp-sk-th':''}`} style={{gridTemplateColumns:`repeat(${columns},minmax(0,1fr))`}}>{Array.from({length:columns},(_,j)=><Skeleton key={j} width={`${65+(j*13+i*7)%30}%`} height={i===0?11:14}/>)}</div>)}</div></div>;
}
export function SkeletonFilters({ count = 2 }) {
    return <div className="imp-sk-filters" aria-hidden="true">{Array.from({length:count},(_,i)=><div key={i}><Skeleton width="65px"/><Skeleton height={42}/></div>)}<Skeleton width={110} height={42}/></div>;
}
export function SkeletonGroup({ count = 3, kind = 'metric', className = '' }) {
    return <div className={`imp-sk-grid ${className}`} style={{'--sk-columns':count}}>{Array.from({length:count},(_,i)=><SkeletonCard key={i} kind={kind}/>)}</div>;
}
export function SkeletonAdmin() {
    return <div className="imp-sk-stack" role="status" aria-label="Carregando indicadores"><Skeleton width={190} height={17}/><SkeletonGroup count={5} className="ap-indicadores-grid"/><Skeleton width={190} height={17}/><SkeletonGroup count={3} className="ap-indicadores-grid ap-grupo-1"/><div className="ap-charts">{Array.from({length:4},(_,i)=><SkeletonCard key={i} kind="chart"/>)}</div></div>;
}
export function SkeletonMonitor() {
    return <div className="imp-sk-stack" role="status" aria-label="Carregando monitoramento"><Skeleton width={200} height={17}/><SkeletonGroup count={2}/><SkeletonFilters count={3}/><Skeleton width={180} height={17}/><SkeletonGroup count={3}/><SkeletonCard kind="detail"/><SkeletonTable columns={3} rows={3}/></div>;
}
