import {Children} from 'react';

export function ResponsiveContainer({children}) {return children;}
const marker=()=>null;
export const Bar=marker,Line=()=>null,Pie=()=>null,Cell=()=>null,CartesianGrid=()=>null,Tooltip=()=>null,XAxis=()=>null,YAxis=()=>null;
function Trend({data,children,bars}) {
  const axis=Children.toArray(children).find(child=>child.type===YAxis);
  const format=axis?.props.tickFormatter||String;
  const max=Math.max(100,...data.map(point=>point.revenue));
  const spacing=382/Math.max(1,data.length);
  const points=data.map((p,i)=>[55+spacing*(i+.5),169-p.revenue/max*132]);
  const interval=Math.ceil(data.length/7);
  return <svg viewBox="0 0 450 205" width="100%" height="100%" aria-hidden="true">
    {[0,1,2,3,4].map(i=><g key={i}><line x1="52" x2="440" y1={169-i*33} y2={169-i*33} stroke="#e5e7eb" strokeDasharray="4 4"/><text x="47" y={173-i*33} fontSize="10" textAnchor="end" fill="#64748b">{format(max*i/4)}</text></g>)}
    {!bars&&<polyline fill="none" stroke="#ff6b00" strokeWidth="3" points={points.map(p=>p.join(',')).join(' ')}/>}
    {data.map((p,i)=>{
      const [x,y]=points[i],width=Math.min(26,spacing*.65);
      return <g key={p.name}><title>{p.name+' · '+format(p.revenue)}</title>{bars?<rect x={x-width/2} y={y} width={width} height={169-y} rx="4" fill="#ff6b00"/>:<circle cx={x} cy={y} r="4" fill="#ff6b00"/>}{i%interval===0&&<text x={x} y="190" fontSize="10" textAnchor="middle" fill="#64748b">{p.name}</text>}</g>;
    })}</svg>;
}
export function BarChart(props) {return <Trend {...props} bars/>;}
export function LineChart(props) {return <Trend {...props}/>;}
export function PieChart({children}) {
  const pie=Children.toArray(children).find(child=>child.type===Pie);
  const items=pie?.props.data||[];
  const colors=Children.toArray(pie?.props.children).map(child=>child.props.fill);
  const total=items.reduce((sum,item)=>sum+item.value,0)||1;
  let start=0;
  return <svg viewBox="0 0 165 165" width="100%" height="100%" aria-hidden="true">
    {items.map((item,i)=>{
      const percent=item.value/total*100;
      const offset=-start;
      start+=percent;
      return <circle key={item.name} cx="82.5" cy="82.5" r="58" fill="none" stroke={colors[i]} strokeWidth="25" pathLength="100" strokeDasharray={Math.max(0,percent-1)+' '+(101-percent)} strokeDashoffset={offset} transform="rotate(-90 82.5 82.5)"><title>{item.name+' · '+item.value}</title></circle>;
    })}</svg>;
}
