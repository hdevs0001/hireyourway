import { ArrowUpRight, BriefcaseBusiness, CircleHelp, LayoutDashboard, MoreHorizontal, Search, Settings, UsersRound, FileText, Plus } from 'lucide-react'
import { candidates, dashboardNav, dashboardStats } from '@/lib/constants'
import { HireYourWayLogo } from "@/components/brand/hireyourway-logo";

const navIcons = [LayoutDashboard, BriefcaseBusiness, UsersRound, FileText, Settings]
export default function DashboardMockup({ compact = false }: { compact?: boolean }) {
  return <div className={`dashboard-window ${compact ? 'dashboard-compact' : ''}`} aria-label="Illustrative recruitment dashboard with sample data">
    <div className="window-bar"><span/><span/><span/><div className="window-address">hireyourway.app/dashboard</div><MoreHorizontal size={16}/></div>
    <div className="dashboard-body"><aside className="dashboard-sidebar"><div className="dash-brand"><HireYourWayLogo /></div><div className="dash-side-label">WORKSPACE</div>{dashboardNav.map((item, i) => { const Icon = navIcons[i]; return <div className={`dash-nav-item ${i === 0 ? 'active' : ''}`} key={item}><Icon size={15}/>{item}</div> })}<div className="dash-sidebar-bottom"><CircleHelp size={15}/> Help & support</div></aside>
    <div className="dashboard-main"><div className="dash-top"><div><span className="dash-overline">YOUR WORKSPACE</span><h3>Good morning, Alex <span>✳</span></h3><p>Here&apos;s what&apos;s happening with your hiring.</p></div><div className="dash-avatar">A</div></div>
      <div className="dash-stats">{dashboardStats.map((stat, i) => <div className="dash-stat" key={stat.label}><div>{stat.label}<ArrowUpRight size={13}/></div><strong>{stat.value}</strong><span>{i === 3 ? 'Great work!' : 'Sample data'}</span></div>)}</div>
      <div className="dash-columns"><div className="dash-table"><div className="dash-panel-head"><div><h4>Recent candidates</h4><p>Your latest applications</p></div><span>View all <ArrowUpRight size={12}/></span></div><div className="table-heading"><span>NAME</span><span>ROLE</span><span>STATUS</span></div>{candidates.map((c, i) => <div className="candidate-row" key={c.name}><div className="candidate-name"><span className={`candidate-avatar avatar-${i}`}>{c.initials}</span><strong>{c.name}</strong></div><span>{c.role}</span><span className={`status status-${c.color}`}>{c.status}</span></div>)}</div><div className="dash-pipeline"><div className="dash-panel-head"><div><h4>Hiring pipeline</h4><p>At a glance</p></div><MoreHorizontal size={15}/></div>{[['Applied', 82], ['In review', 61], ['Interview', 43], ['Hired', 25]].map(([label, width], i) => <div className="pipeline-row" key={label}><div><span>{label}</span><span>{[24, 16, 8, 3][i]}</span></div><div className="pipeline-track"><span style={{ width: `${width}%` }}/></div></div>)}</div></div>
      <div className="dash-bottom"><span><Search size={13}/> Find your next great teammate</span><span><Plus size={13}/> New job</span></div>
    </div></div></div>
}
