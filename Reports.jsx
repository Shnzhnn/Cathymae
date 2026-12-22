import {useState} from 'react';
import {BadgeCheck,Download,HandCoins,Receipt,ShoppingBag} from 'lucide-react';
import {useStore} from '../../context/Store';
import {PageTitle,Status} from '../../components/common/UI';
import {Pagination,Stats,Table,usePagination} from '../../components/admin/AdminUI';
import {BestFoods,Breakdown,tally,trend,TrendChart,within} from '../../components/admin/Analytics';
import {dateLabel,money} from '../../utils/format';

export function Reports() {
  const {data}=useStore();
  const [range,setRange]=useState(7);
  const rows=within(data.orders.filter(o=>o.status==='Delivered'),range,'updated').sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
  const pages=usePagination(rows);
  const total=rows.reduce((sum,o)=>sum+o.total,0);
  const items=tally(rows);
  const byCategory=new Map();
  for(const item of items)byCategory.set(item.category,(byCategory.get(item.category)||0)+item.sales);
  const chart=[...byCategory].map(([name,value])=>({name,value}));
  const stats=[[HandCoins,'Total Revenue',money(total)],[ShoppingBag,'Total Sales',items.reduce((sum,i)=>sum+i.units,0)],[Receipt,'Average Order Value',money(rows.length?total/rows.length:0)],[BadgeCheck,'Completed Orders',rows.length]];
  function exportFile() {
    const lines=[['Order ID','Customer','Completed date','Payment method','Status','Total PHP'],
      ...rows.map(o=>[o.id,o.name,dateLabel(o.updated),o.payment,o.status,o.total.toFixed(2)])];
    const quote=value=>{
      const clean=String(value);
      return '"'+(/^[=+@\-\t\r]/.test(clean)?"'":'')+clean.replaceAll('"','""')+'"';
    };
    const url=URL.createObjectURL(new Blob([lines.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='foodie-express-sales-'+range+'-days.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <><PageTitle title="Sales Reports" copy="Review revenue, completed orders and top-selling dishes." action={<button className="btn primary" onClick={exportFile}><Download size={18}/> Export Report</button>}/>
    <div className="tabs">{[[1,'Daily'],[7,'Weekly'],[30,'Monthly']].map(([days,label])=><button className={'tab '+(range===days?'active':'')} key={days} onClick={()=>{setRange(days);pages.setPage(1);}} aria-pressed={range===days}>{label}</button>)}</div>
    <Stats items={stats}/><div className="dashboard-grid"><section className="panel"><h2>Revenue Trend</h2><TrendChart data={trend(rows,range)}/></section><section className="panel"><h2>Sales by Category</h2><Breakdown data={chart} label="Sales by category"/></section></div>
    <div className="dashboard-grid"><section className="panel admin-panel"><h2>Transaction History</h2><Table caption="Completed order transactions" columns={['Order','Customer','Completed','Payment','Amount','Status']} rows={pages.rows} row={o=>[<b>{o.id}</b>,o.name,dateLabel(o.updated),o.payment,money(o.total),<Status value={o.status}/>]}/><Pagination {...pages}/></section><section className="panel"><h2>Best-Selling Foods</h2><BestFoods items={items}/></section></div></>;
}
