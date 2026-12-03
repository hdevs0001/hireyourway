import { BriefcaseBusiness, ChartNoAxesCombined, Code2, FileText, Kanban, LayoutGrid, Layers3, MousePointer2, ScanText, Sparkles, UsersRound, Zap } from 'lucide-react'

export const navLinks = [{ label: 'Home', href: '#home' }, { label: 'About', href: '#about' }, { label: 'Features', href: '#features' }, { label: 'How It Works', href: '#how-it-works' }, { label: 'FAQ', href: '#faq' }]
export const copy = {
  hero: { eyebrow: 'RECRUITMENT, MADE SIMPLE', title: 'Hire the right people,', highlight: 'your way.', description: 'HireYourWay brings your job posts, applications, resumes and candidates into one calm dashboard, with an application form you can embed anywhere.', trust: 'No credit card required · Set up in minutes' },
  about: { eyebrow: 'ABOUT HIREYOURWAY', title: 'Recruitment shouldn’t feel like spreadsheet chaos.', description: 'Scattered emails, overflowing resume folders, endless spreadsheets? There’s a better way. Bring your entire hiring process together in one organized place—and make room for the human part of hiring.' },
  features: { eyebrow: 'THOUGHTFULLY BUILT FOR YOU', title: 'Everything you need to hire well', description: 'All the tools you need, none of the overwhelm. Meet your new favorite way to hire.' },
  steps: { eyebrow: 'SIMPLE FROM START TO FINISH', title: 'From job post to hired in 4 steps', description: 'A little less busywork. A lot more finding your people.' },
  dashboard: { eyebrow: 'A LITTLE MORE CLARITY', title: 'Your whole pipeline, at a glance', description: 'From first application to final decision, see the whole picture in one beautifully simple workspace.' },
  benefits: { eyebrow: 'WHY HIREYOURWAY', title: 'Less admin. Better hiring.', description: 'Because great hiring should feel good for everyone involved.' },
  testimonials: { eyebrow: 'KIND WORDS, COMING SOON', title: 'What hiring teams will say', description: 'We’re excited to share real stories from teams like yours soon.' },
  faq: { eyebrow: 'GOOD TO KNOW', title: 'Questions? We’ve got answers.', description: 'A little more clarity for your hiring journey. Still have questions? We’re here to help.' },
  cta: { title: 'Ready to hire your way?', description: 'Make space for great people. We’ll help you take care of the rest.' },
}
export const highlights = ['One place for everything', 'Embed in minutes', 'Built for small teams']
export const features = [
  { icon: UsersRound, title: 'Candidate Management', description: 'Keep every candidate profile, note and hiring history together.', visual: ['All candidates', 'Profiles & notes'], tint: 'lavender' },
  { icon: BriefcaseBusiness, title: 'Job Management', description: 'Create, edit and publish your openings in just a few clicks.', visual: ['Product Designer', 'Published'], tint: 'peach' },
  { icon: Kanban, title: 'Application Tracking', description: 'Move applicants through your pipeline with a clear view of every stage.', visual: ['Applied', 'In review', 'Interview'], tint: 'mint' },
  { icon: FileText, title: 'Resume Management', description: 'Keep resumes organized and open them right from a candidate profile.', visual: ['Resume.pdf', 'Ready to review'], tint: 'sand' },
  { icon: Code2, title: 'Embeddable Application Widget', description: 'Add a ready-made application form to your own website, without another server.', visual: ['yourwebsite.com/careers', 'Apply now ↗'], tint: 'lavender' },
  { icon: Sparkles, title: 'Smart Resume Insights', description: 'AI-assisted parsing brings skills and fit into focus right on your dashboard.', visual: ['Skills found', 'Design', 'Research', 'Strategy'], tint: 'peach' },
]
export const steps = [
  { title: 'Create your job', description: 'Add the role, requirements and all the important details.' },
  { title: 'Share or embed', description: 'Publish the link or add the widget to your own site.' },
  { title: 'Collect applications', description: 'Candidates sign in and apply. Resumes arrive organized.' },
  { title: 'Review and hire', description: 'Track, shortlist and move great candidates to hired.' },
]
export const benefits = [
  { icon: LayoutGrid, title: 'Organized recruitment', description: 'Everything has a place, so nothing gets lost along the way.', tint: 'lavender' },
  { icon: MousePointer2, title: 'Easier candidate tracking', description: 'See where every candidate stands, at a glance.', tint: 'sand' },
  { icon: Zap, title: 'Faster shortlisting', description: 'Find the details you need to make thoughtful decisions.', tint: 'white' },
  { icon: Layers3, title: 'One source of truth', description: 'Keep your team on the same page, from start to finish.', tint: 'peach' },
  { icon: Code2, title: 'No extra server to manage', description: 'Embed your application form without extra infrastructure.', tint: 'white' },
  { icon: ChartNoAxesCombined, title: 'Looks great on your site', description: 'Give candidates a seamless experience from the first click.', tint: 'mint' },
]
// TODO: replace with real customer testimonials
export const testimonials = [
  { quote: 'Your team’s story could go here. Share what a calmer hiring process means to you.', name: 'Future customer', role: 'Hiring team · Placeholder', initials: 'FC' },
  { quote: 'A little more room for people, and a little less time spent on admin.', name: 'Future customer', role: 'Small business · Placeholder', initials: 'FC' },
  { quote: 'We can’t wait to hear how HireYourWay helps you find your next great teammate.', name: 'Future customer', role: 'People team · Placeholder', initials: 'FC' },
]
export const faqs = [
  { question: 'What is HireYourWay?', answer: 'HireYourWay is a recruitment management platform that brings your jobs, applications, candidates and resumes together in one place.' },
  { question: 'Do I need a developer to use the application widget?', answer: 'The ready-made widget can be embedded on your website without a separate server. You may need access to edit your site’s code.' },
  { question: 'How do candidates apply?', answer: 'Candidates sign in securely and complete your application form in a few clicks.' },
  { question: 'Can I manage resumes and candidates in one place?', answer: 'Yes. Candidate profiles and resumes are organized together in your dashboard.' },
  { question: 'Is my candidates’ data secure?', answer: 'Candidates sign in securely using OAuth. Contact us if you have specific questions about how candidate data is handled.' },
  { question: 'How do I get started?', answer: 'Choose Get Started to create an account, then add your first job opening.' },
]
export const candidates = [
  { initials: 'AM', name: 'Alex Morgan', role: 'Product Designer', status: 'In review', color: 'purple' },
  { initials: 'JL', name: 'Jordan Lee', role: 'Frontend Developer', status: 'Interview', color: 'orange' },
  { initials: 'SK', name: 'Sam Kim', role: 'Product Designer', status: 'Shortlisted', color: 'green' },
]
export const dashboardNav = ['Overview', 'Jobs', 'Candidates', 'Resumes', 'Settings']
export const dashboardStats = [{ label: 'Open jobs', value: '04' }, { label: 'New applicants', value: '24' }, { label: 'In review', value: '08' }, { label: 'Hired', value: '03' }]
export const footerLinks = { Product: [{ label: 'Features', href: '#features' }, { label: 'How It Works', href: '#how-it-works' }, { label: 'FAQ', href: '#faq' }], Company: [{ label: 'About', href: '#about' }, { label: 'Contact', href: 'mailto:hello@hireyourway.com' }] }
export const miniIcons = [UsersRound, BriefcaseBusiness, Kanban, FileText, ScanText]
