import {useState} from 'react';
import {Wallet,CalendarDays,BarChart3,PackageCheck} from 'lucide-react';
import {PageTitle} from '../../components/common/UI';
import {Stats,Table,Pagination,usePagination} from '../../components/admin/AdminUI';
import {trend,TrendChart} from '../../components/admin/Analytics';
import {useDeliveries} from '../../hooks/useDeliveries';
import {earnings,rangeDeliveries} from '../../utils/delivery';
import {dateLabel,money} from '../../utils/format';

export function EarningsPage() {
  const {completed}=useDeliveries();
  const [period,setPeriod]=useState(7);
  const rows=rangeDeliveries(completed,period).sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
  const page=usePagination(rows);
  return <><PageTitle title="Earnings" copy="Delivery fees earned from completed drop-offs."/>
    <Stats items={[[Wallet,"Today's Earnings",money(earnings(completed,1))],[CalendarDays,'Weekly Earnings',money(earnings(completed,7))],[BarChart3,'Monthly Earnings',money(earnings(completed,30))],[PackageCheck,'Total Completed',completed.length]]}/>
    <section className="panel stack"><div className="line"><h2>Earnings Overview</h2><div className="actions">{[[1,'Daily'],[7,'Weekly'],[30,'Monthly']].map(([value,label])=><button className={'tab '+(period===value?'active':'')} key={value} aria-pressed={period===value} onClick={()=>{setPeriod(value);page.setPage(1);}}>{label}</button>)}</div></div>
    <TrendChart data={trend(rows.map(d=>({...d,total:d.fee})),period)} bars label="Delivery earnings" />
    <Table caption="Delivery earnings history" columns={['Order ID','Delivery ID','Completed','Earnings']} rows={page.rows} row={d=>[d.orderId,d.id,dateLabel(d.updated),money(d.fee)]}/><Pagination {...page}/></section></>;
}
