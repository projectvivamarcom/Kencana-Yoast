# QA Master Checklist — Kencana System

## 1. Website Publik (`https://kencanaindonesia.co.id` / `http://localhost:3000`)
- [x] Homepage (`/`) — Load, console, network, MiCan chatbot widget
- [x] Produk (`/produk`) — Load, console, network
- [x] Kalkulator (`/kalkulator-kencana`) — Load, console, network
- [x] Berita (`/berita`) — Load, console, network
- [x] Karir (`/karir`) — Load, console, network
- [x] Perusahaan (`/perusahaan`) — Load, console, network
- [x] Distributor (`/distributor-kencana`) — Load, console, network
- [ ] Multilingual ID/EN switch — NOT TESTED
- [ ] Career job application submission — NOT TESTED (Production safety)
- [ ] Newsletter subscription submission — NOT TESTED (Production safety)

## 2. Admin Portal (`https://kencanaindonesia.co.id/admin` / `http://localhost:5173`)
- [x] Authentication (Session active as Super Admin)
- [x] Dashboard (`/admin/dashboard`)
- [x] Marketing & Analytics (`/admin/marketing-analytics`)
- [x] Articles (`/admin/posts`)
- [x] Products (`/admin/products`)
- [x] Careers (`/admin/careers`)
- [x] Kencana SEO (`/admin/seo-audit`)
- [x] Users (`/admin/users`)
- [x] Settings (`/admin/settings`)
- [x] Events (`/admin/events`)
- [x] EventsV2 (`/admin/events-v2`)
- [x] Marketing Budget (`/admin/marketing-budget`)
- [x] Socmed (`/admin/socmed`)
- [x] NMCC (`/admin/nmcc`)
- [x] Subscribers (`/admin/subscribers`)
- [x] MicanChats (`/admin/mican-chats`)
- [x] Branches (`/admin/branches`)
- [x] HR Requests (`/admin/hr/requests`)
- [x] Media (`/admin/media`)
- [x] Estimations / Kalkulator (`/admin/estimations`)
- [x] Telemarketing (`/admin/telemarketing/penawaran-leads`) — Tabs, `+ Tambah Lead` modal, `Lembar Region` PIC assignment
- [ ] Purchase / Production / Categories / Tags — NOT TESTED
- [ ] CRUD Create/Edit/Delete with `QA_TEST_` dummy data — NOT TESTED (requires dedicated QA test run)
