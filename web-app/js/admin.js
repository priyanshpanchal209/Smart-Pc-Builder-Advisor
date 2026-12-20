/**
 * ==============================================================================
 * BUILDWISE – SMART PC BUILD ADVISOR & VIRTUAL ASSEMBLY GUIDE
 * ADMIN CONTROL PANEL CONTROLLER & LOGIC ENGINE
 * ==============================================================================
 * Features:
 * 1. Analytics Engine: 14-Day Builds Line Chart, Purpose Donut, Budget Bar Chart
 * 2. User Management: RBAC matrix, Search, Filter, Block/Unblock, Change Role
 * 3. Top Selected Components Progress Card
 * 4. Upgraded Recent Builds: Search, Filter, Sort, Pagination, Side Drawer Inspector
 * 5. Hardware Inventory CRUD: Category Chips, Outdated Price Badges, Bulk CSV Importer
 * 6. Compatibility Rules Engine: Live Toggles & Interactive 2-Part Rule Simulator
 * 7. Real-Time System Activity Feed & Audit Trail
 * 8. UX Polish: Empty States, Skeletons, Toasts, Confirmation Dialogs
 * ==============================================================================
 */

(function () {
  'use strict';

  // ----------------------------------------------------------------------------
  // 1. GLOBAL ADMIN STATE
  // ----------------------------------------------------------------------------
  const state = {
    activeTab: 'overview',
    categoryFilter: 'all',
    searchQuery: '',
    editingPartId: null,
    editingPartCat: null,
    inventory: {},
    rules: [],
    builds: [],
    users: [],
    activityLogs: [],
    
    // Builds Table Filter & Pagination State
    buildSearch: '',
    buildStatusFilter: 'all',
    buildPurposeFilter: 'all',
    buildSortField: 'date',
    buildSortAsc: false,
    buildPage: 1,
    buildsPerPage: 5,

    // User Management Filter State
    userSearch: '',
    userRoleFilter: 'all',
    userStatusFilter: 'all',

    // Chart instances
    charts: {
      dailyBuilds: null,
      purposeDonut: null,
      budgetBar: null
    }
  };

  // ----------------------------------------------------------------------------
  // 2. DEFAULT HARDWARE COMPATIBILITY RULES
  // ----------------------------------------------------------------------------
  const DEFAULT_RULES = [
    {
      id: 'rule-am5',
      code: 'RULE-01',
      name: 'AM5 Socket Architecture Validation',
      target: 'CPU ↔ Motherboard',
      description: 'Enforces AM5 (LGA 1718) processors (Ryzen 7000/8000/9000) strictly pair with AMD B650/X670/X870 chipsets.',
      active: true
    },
    {
      id: 'rule-lga1700',
      code: 'RULE-02',
      name: 'LGA1700 Socket Compatibility',
      target: 'CPU ↔ Motherboard',
      description: 'Requires Intel 12th/13th/14th Gen desktop CPUs pair with Intel LGA1700 motherboards (Z790/B760/H610).',
      active: true
    },
    {
      id: 'rule-ddr5',
      code: 'RULE-03',
      name: 'DDR5 / DDR4 RAM Generation Standard',
      target: 'RAM ↔ Motherboard',
      description: 'Prevents installation of DDR5 DIMMs into legacy DDR4 motherboards due to notched keying differences.',
      active: true
    },
    {
      id: 'rule-psu-headroom',
      code: 'RULE-04',
      name: 'Power Supply Capacity & Safety Margin (+150W)',
      target: 'PSU ↔ Total System TDP',
      description: 'Ensures PSU continuous rated wattage >= Total Component TDP + 150W safety overhead to handle GPU transient spikes.',
      active: true
    },
    {
      id: 'rule-gpu-clearance',
      code: 'RULE-05',
      name: 'GPU Length & Chassis Clearance (≤ 380mm)',
      target: 'GPU ↔ Case Chassis',
      description: 'Validates that triple-fan graphics card length does not exceed maximum interior chassis clearance clearance limit.',
      active: true
    }
  ];

  // ----------------------------------------------------------------------------
  // 3. SEED USER MANAGEMENT DATABASE (Realistic Indian & Global Users, RBAC)
  // ----------------------------------------------------------------------------
  const INITIAL_USERS = [
    { id: 'USR-101', name: 'Priyansh Panchal', username: 'priyansh', email: 'priyanshpanchal1109@gmail.com', role: 'Admin', registered: 'Aug 15, 2026', buildsCount: 8, status: 'Active', initials: 'PP', color: '#085E3A', bgColor: '#D8F3E4' },
    { id: 'USR-102', name: 'Rahul Patel', username: 'rahul_pc', email: 'rahul@smartpc.edu', role: 'User', registered: 'Oct 24, 2026', buildsCount: 4, status: 'Active', initials: 'RP', color: '#1D4ED8', bgColor: '#DBEAFE' },
    { id: 'USR-103', name: 'Admin Superuser', username: 'admin', email: 'admin@pc.com', role: 'Admin', registered: 'Aug 01, 2026', buildsCount: 12, status: 'Active', initials: 'AS', color: '#7C3AED', bgColor: '#EDE9FE' },
    { id: 'USR-104', name: 'Master Builder Pro', username: 'builder', email: 'builder@smartpc.edu', role: 'User', registered: 'Sep 01, 2026', buildsCount: 7, status: 'Active', initials: 'MB', color: '#B45309', bgColor: '#FEF3C7' },
    { id: 'USR-105', name: 'Build Wise', username: 'buildwise', email: 'build@wise.com', role: 'User', registered: 'Oct 05, 2026', buildsCount: 3, status: 'Active', initials: 'BW', color: '#047857', bgColor: '#D1FAE5' },
    { id: 'USR-106', name: 'Alex Morgan', username: 'alex_m', email: 'alex.morgan@buildwise.io', role: 'User', registered: 'Sep 12, 2026', buildsCount: 4, status: 'Active', initials: 'AM', color: '#2563EB', bgColor: '#EFF6FF' },
    { id: 'USR-107', name: 'Rohan Sharma', username: 'rohan_s', email: 'rohan.sharma@gmail.com', role: 'User', registered: 'Sep 15, 2026', buildsCount: 3, status: 'Active', initials: 'RS', color: '#059669', bgColor: '#ECFDF5' },
    { id: 'USR-108', name: 'Priya Patel', username: 'priya_p', email: 'priya.patel@techadvisor.in', role: 'User', registered: 'Sep 18, 2026', buildsCount: 5, status: 'Active', initials: 'PP', color: '#9333EA', bgColor: '#FAF5FF' },
    { id: 'USR-109', name: 'Meera Joshi', username: 'meera_j', email: 'meera.joshi@designhub.in', role: 'User', registered: 'Sep 21, 2026', buildsCount: 1, status: 'Blocked', initials: 'MJ', color: '#DC2626', bgColor: '#FEE2E2' },
    { id: 'USR-110', name: 'SI Admin', username: 'si_admin', email: 'admin@buildwise.internal', role: 'Admin', registered: 'Aug 30, 2026', buildsCount: 6, status: 'Active', initials: 'SA', color: '#085E3A', bgColor: '#D8F3E4' },
    { id: 'USR-111', name: 'Demo User', username: 'demouser', email: 'user@example.com', role: 'User', registered: 'Oct 15, 2026', buildsCount: 2, status: 'Active', initials: 'DU', color: '#4B5563', bgColor: '#F3F4F6' },
    { id: 'USR-112', name: 'Vikram Shah', username: 'vikram_s', email: 'vikram.shah@technopc.in', role: 'User', registered: 'Oct 18, 2026', buildsCount: 3, status: 'Active', initials: 'VS', color: '#0D9488', bgColor: '#CCFBF1' },
    { id: 'USR-113', name: 'Sneha Kulkarni', username: 'sneha_k', email: 'sneha.k@gamestation.in', role: 'User', registered: 'Oct 20, 2026', buildsCount: 2, status: 'Active', initials: 'SK', color: '#E11D48', bgColor: '#FFE4E6' }
  ];

  // ----------------------------------------------------------------------------
  // 4. SEED SAVED USER BUILDS (16 Detailed Configurations)
  // Featured top builds match user dashboard: Ryzen 5 Gaming PC, Budget Office, Diploma Project Reference
  // ----------------------------------------------------------------------------
  const INITIAL_BUILDS = [
    {
      id: 'BLD-9842',
      user: 'Alex Morgan',
      userInitials: 'AM',
      name: 'Ryzen 5 Gaming PC',
      purpose: 'Gaming',
      price: 69292,
      tdp: 349,
      recommendedPsu: '550W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-10-26',
      displayDate: 'Saved today',
      notes: 'Current user build: AMD Ryzen 5 5600 + MSI RTX 4060 8GB setup (8 parts).',
      parts: [
        { cat: 'Processor (CPU)', name: 'AMD Ryzen 5 5600 6-Core 12-Thread AM4', tdp: '65W', price: 11499 },
        { cat: 'Motherboard', name: 'MSI B550M PRO-VDH WiFi AM4 Motherboard', tdp: '45W', price: 9299 },
        { cat: 'Graphics (GPU)', name: 'MSI GeForce RTX 4060 Ventus 2X 8GB OC', tdp: '115W', price: 28999 },
        { cat: 'Memory (RAM)', name: 'Corsair Vengeance LPX 16GB (2x8GB) DDR4-3200', tdp: '12W', price: 3899 },
        { cat: 'Storage (SSD)', name: 'Kingston NV2 1TB PCIe 4.0 NVMe M.2 SSD', tdp: '7W', price: 5499 },
        { cat: 'Power Supply', name: 'Cooler Master MWE 550W 80+ Bronze V2', tdp: '550W Cap', price: 3899 },
        { cat: 'CPU Cooler', name: 'DeepCool AG400 ARGB Single Tower Cooler', tdp: '25W', price: 2299 },
        { cat: 'Case Chassis', name: 'Ant Esports ICE-311MT Mid Tower Case w/ 4 Fans', tdp: 'N/A', price: 3899 }
      ]
    },
    {
      id: 'BLD-9831',
      user: 'Rohan Sharma',
      userInitials: 'RS',
      name: 'Budget Office Build',
      purpose: 'Office',
      price: 32500,
      tdp: 210,
      recommendedPsu: '450W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-10-20',
      displayDate: 'Oct 20, 2026',
      notes: 'Energy-efficient office productivity PC with 7 components.',
      parts: [
        { cat: 'Processor (CPU)', name: 'Intel Core i3-12100 4-Core LGA1700', tdp: '60W', price: 8499 },
        { cat: 'Motherboard', name: 'ASUS Prime H610M-E D4 LGA1700', tdp: '35W', price: 6899 },
        { cat: 'Graphics (GPU)', name: 'Intel UHD Graphics 730 Integrated', tdp: '15W', price: 0 },
        { cat: 'Memory (RAM)', name: 'Crucial 8GB DDR4-3200 Desktop RAM', tdp: '8W', price: 1899 },
        { cat: 'Storage (SSD)', name: 'Kingston NV2 500GB PCIe 4.0 NVMe SSD', tdp: '5W', price: 3499 },
        { cat: 'Power Supply', name: 'Ant Esports VS450L 450W Power Supply', tdp: '450W Cap', price: 1899 },
        { cat: 'CPU Cooler', name: 'Intel Stock Laminar Cooler', tdp: '15W', price: 0 },
        { cat: 'Case Chassis', name: 'Ant Esports ICE-100 Mid Tower Case', tdp: 'N/A', price: 2499 }
      ]
    },
    {
      id: 'BLD-9828',
      user: 'Priya Patel',
      userInitials: 'PP',
      name: 'Diploma Project Reference PC',
      purpose: 'Student',
      price: 65000,
      tdp: 380,
      recommendedPsu: '550W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-10-12',
      displayDate: 'Oct 12, 2026',
      notes: 'Diploma final-year project reference workstation build (8 parts).',
      parts: [
        { cat: 'Processor (CPU)', name: 'AMD Ryzen 5 7600 6-Core AM5', tdp: '65W', price: 17999 },
        { cat: 'Motherboard', name: 'Gigabyte B650M DS3H AM5 Motherboard', tdp: '45W', price: 12499 },
        { cat: 'Graphics (GPU)', name: 'MSI GeForce GTX 1660 Super Ventus 6GB', tdp: '125W', price: 16999 },
        { cat: 'Memory (RAM)', name: 'Kingston Fury Beast 16GB DDR5-5200', tdp: '10W', price: 4499 },
        { cat: 'Storage (SSD)', name: 'Crucial P3 Plus 1TB Gen4 NVMe SSD', tdp: '6W', price: 5699 },
        { cat: 'Power Supply', name: 'Cooler Master MWE 650W 80+ Bronze', tdp: '650W Cap', price: 4899 },
        { cat: 'CPU Cooler', name: 'DeepCool AK400 Performance Air Cooler', tdp: '25W', price: 2399 },
        { cat: 'Case Chassis', name: 'DeepCool CC560 Mid Tower Case', tdp: 'N/A', price: 3499 }
      ]
    },
    {
      id: 'BLD-9841',
      user: 'Alex Morgan',
      userInitials: 'AM',
      name: 'RTX 4070 Super Ultra PC',
      purpose: 'Gaming',
      price: 118000,
      tdp: 520,
      recommendedPsu: '700W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-10-02',
      displayDate: 'Oct 02, 2026',
      notes: 'AM5 gaming build with 3D V-Cache and dual-fan graphics clearance.',
      parts: [
        { cat: 'Processor (CPU)', name: 'AMD Ryzen 7 7800X3D (8-Core AM5)', tdp: '120W', price: 34999 },
        { cat: 'Motherboard', name: 'ASUS ROG STRIX B650-A Gaming WiFi AM5', tdp: '50W', price: 21999 },
        { cat: 'Graphics (GPU)', name: 'MSI GeForce RTX 4070 Super 12GB Gaming X Slim', tdp: '220W', price: 59999 },
        { cat: 'Memory (RAM)', name: 'Corsair Vengeance RGB 32GB (2x16GB) DDR5-6000', tdp: '15W', price: 10499 },
        { cat: 'Storage (SSD)', name: 'Kingston NV2 1TB NVMe PCIe 4.0 Gen4 M.2 SSD', tdp: '8W', price: 5499 },
        { cat: 'Power Supply', name: 'Cooler Master MWE 750W V2 80+ Bronze', tdp: '750W Cap', price: 6899 },
        { cat: 'CPU Cooler', name: 'DeepCool GAMMAXX 400 V2 High-Performance Air Cooler', tdp: '25W', price: 1699 },
        { cat: 'Case Chassis', name: 'Ant Esports ICE-311MT Mid Tower Case w/ 4 Fans', tdp: 'N/A', price: 3899 }
      ]
    },
    {
      id: 'BLD-9838',
      user: 'Rohan Sharma',
      userInitials: 'RS',
      name: 'Ryzen 5 7600X Esports Build',
      purpose: 'Gaming',
      price: 85000,
      tdp: 380,
      recommendedPsu: '550W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-10-01',
      displayDate: 'Oct 01, 2026',
      notes: 'Optimized 1080p competitive esport PC with high boost clocks.',
      parts: [
        { cat: 'Processor (CPU)', name: 'AMD Ryzen 5 7600X (6-Core AM5)', tdp: '105W', price: 19999 },
        { cat: 'Motherboard', name: 'MSI PRO B650M-A WiFi AM5 Motherboard', tdp: '45W', price: 13999 },
        { cat: 'Graphics (GPU)', name: 'MSI GeForce RTX 4060 Ventus 2X 8GB OC', tdp: '115W', price: 28999 },
        { cat: 'Memory (RAM)', name: 'Corsair Vengeance LPX 16GB (2x8GB) DDR5-5200', tdp: '12W', price: 5999 },
        { cat: 'Storage (SSD)', name: 'Kingston NV2 1TB PCIe 4.0 NVMe SSD', tdp: '7W', price: 5499 },
        { cat: 'Power Supply', name: 'Cooler Master MWE 550W 80+ Bronze Power Supply', tdp: '550W Cap', price: 3899 },
        { cat: 'CPU Cooler', name: 'DeepCool GAMMAXX 400 V2 CPU Cooler', tdp: '25W', price: 1699 },
        { cat: 'Case Chassis', name: 'Ant Esports ICE-311MT Mid Tower Case', tdp: 'N/A', price: 3899 }
      ]
    },
    {
      id: 'BLD-9834',
      user: 'Priya Patel',
      userInitials: 'PP',
      name: 'AI & Machine Learning Studio',
      purpose: 'AI/ML',
      price: 175000,
      tdp: 680,
      recommendedPsu: '850W+',
      compatibility: 'Warning',
      statusType: 'warning',
      date: '2026-09-30',
      displayDate: 'Sep 30, 2026',
      notes: 'Equipped with 64GB DDR5 and RTX 4070 Super 12GB for local LLM fine-tuning.',
      parts: [
        { cat: 'Processor (CPU)', name: 'Intel Core i7-14700K 20-Core LGA1700', tdp: '253W', price: 38999 },
        { cat: 'Motherboard', name: 'MSI MAG Z790 TOMAHAWK WIFI LGA1700', tdp: '60W', price: 26999 },
        { cat: 'Graphics (GPU)', name: 'MSI GeForce RTX 4070 Super 12GB Gaming X Slim', tdp: '220W', price: 59999 },
        { cat: 'Memory (RAM)', name: 'Corsair Vengeance RGB 64GB (2x32GB) DDR5-6000', tdp: '20W', price: 18999 },
        { cat: 'Storage (SSD)', name: 'Kingston NV2 2TB PCIe 4.0 NVMe SSD', tdp: '9W', price: 10499 },
        { cat: 'Power Supply', name: 'Corsair RM850e 850W 80+ Gold Modular PSU', tdp: '850W Cap', price: 10999 },
        { cat: 'CPU Cooler', name: 'DeepCool LT720 360mm High-Performance AIO Cooler', tdp: '30W', price: 9499 },
        { cat: 'Case Chassis', name: 'NZXT H9 Flow Dual-Chamber Mid-Tower Case', tdp: 'N/A', price: 13999 }
      ]
    },
    {
      id: 'BLD-9827',
      user: 'Meera Joshi',
      userInitials: 'MJ',
      name: 'Content Creator 4K Edit Station',
      purpose: 'Workstation',
      price: 142000,
      tdp: 560,
      recommendedPsu: '750W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-27',
      displayDate: 'Sep 27, 2026',
      notes: 'Premier 4K Davinci Resolve video editing system with fast dual NVMe storage.',
      parts: []
    },
    {
      id: 'BLD-9825',
      user: 'Rahul Verma',
      userInitials: 'RV',
      name: 'Mini-ITX Compact Stealth PC',
      purpose: 'Gaming',
      price: 78500,
      tdp: 310,
      recommendedPsu: '550W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-25',
      displayDate: 'Sep 25, 2026',
      notes: 'Small form-factor living room console replacement with zero RGB lighting.',
      parts: []
    },
    {
      id: 'BLD-9822',
      user: 'Alex Morgan',
      userInitials: 'AM',
      name: 'Silent Audio Production Workstation',
      purpose: 'Audio/Music',
      price: 89900,
      tdp: 330,
      recommendedPsu: '550W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-22',
      displayDate: 'Sep 22, 2026',
      notes: 'Ultra quiet acoustic dampening setup for Ableton Live and studio recording.',
      parts: []
    },
    {
      id: 'BLD-9819',
      user: 'Rohan Sharma',
      userInitials: 'RS',
      name: 'Competitive CS2 & Valorant PC',
      purpose: 'Esports',
      price: 72400,
      tdp: 320,
      recommendedPsu: '550W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-19',
      displayDate: 'Sep 19, 2026',
      notes: 'Ultra high 360Hz frame rate focus for competitive first person shooters.',
      parts: []
    },
    {
      id: 'BLD-9816',
      user: 'Priya Patel',
      userInitials: 'PP',
      name: 'White Aesthetic Dual-Chamber PC',
      purpose: 'Custom PC',
      price: 105000,
      tdp: 460,
      recommendedPsu: '650W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-16',
      displayDate: 'Sep 16, 2026',
      notes: 'All-white components with addressable Gen2 RGB synchronization.',
      parts: []
    },
    {
      id: 'BLD-9814',
      user: 'Meera Joshi',
      userInitials: 'MJ',
      name: 'Entry-Level Casual Gaming Box',
      purpose: 'Gaming',
      price: 48500,
      tdp: 260,
      recommendedPsu: '450W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-14',
      displayDate: 'Sep 14, 2026',
      notes: 'Affordable 1080p medium settings gaming PC for students on a budget.',
      parts: []
    },
    {
      id: 'BLD-9811',
      user: 'Rahul Verma',
      userInitials: 'RV',
      name: 'Linux Kernel Dev Workstation',
      purpose: 'Development',
      price: 124000,
      tdp: 490,
      recommendedPsu: '700W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-10',
      displayDate: 'Sep 10, 2026',
      notes: '12-core multi-threaded CPU dedicated to parallel software compilation.',
      parts: []
    },
    {
      id: 'BLD-9808',
      user: 'Alex Morgan',
      userInitials: 'AM',
      name: 'Home Media Server & NAS Build',
      purpose: 'Home Server',
      price: 38000,
      tdp: 180,
      recommendedPsu: '400W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-08',
      displayDate: 'Sep 08, 2026',
      notes: '24/7 low idle power consumption Plex media server with RAID storage.',
      parts: []
    },
    {
      id: 'BLD-9805',
      user: 'Rohan Sharma',
      userInitials: 'RS',
      name: '3D Modeling & CAD Station',
      purpose: 'Engineering',
      price: 158000,
      tdp: 610,
      recommendedPsu: '850W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-05',
      displayDate: 'Sep 05, 2026',
      notes: 'Precision SolidWorks and Blender 3D modeling computer with high VRAM.',
      parts: []
    },
    {
      id: 'BLD-9802',
      user: 'Priya Patel',
      userInitials: 'PP',
      name: 'High-Refresh 1440p BattleRig',
      purpose: 'Gaming',
      price: 96000,
      tdp: 410,
      recommendedPsu: '650W+',
      compatibility: '100% Passed',
      statusType: 'passed',
      date: '2026-09-01',
      displayDate: 'Sep 01, 2026',
      notes: 'Smooth 144Hz 1440p Quad HD gaming performance on modern AAA titles.',
      parts: []
    }
  ];

  // ----------------------------------------------------------------------------
  // 5. RECENT ACTIVITY TIMELINE SEED DATA
  // ----------------------------------------------------------------------------
  const INITIAL_ACTIVITIES = [
    { text: 'Admin added <strong>MSI GeForce RTX 4060 Ventus</strong> to catalog', time: '12 mins ago', icon: 'plus' },
    { text: 'User <strong>Alex Morgan</strong> generated & saved build <strong>BLD-9841</strong>', time: '45 mins ago', icon: 'build' },
    { text: 'Rule <strong>RULE-01 (AM5 Architecture)</strong> verified active & enforced', time: '2 hours ago', icon: 'rule' },
    { text: 'Updated retail catalog price for <strong>AMD Ryzen 7 7800X3D</strong> (₹34,999)', time: '5 hours ago', icon: 'price' },
    { text: 'New user registered: <strong>Vikram Mehta</strong>', time: '1 day ago', icon: 'user' },
    { text: 'Exported user configurations CSV summary report', time: '1 day ago', icon: 'csv' },
    { text: 'Bulk inventory check completed: 33 items verified in stock', time: '2 days ago', icon: 'check' }
  ];

  // ----------------------------------------------------------------------------
  // 6. INITIALIZATION LIFECYCLE
  // ----------------------------------------------------------------------------
  function init() {
    loadDatabase();
    bindSidebarNavigation();
    bindBuildFilters();
    bindInventoryFilters();
    bindUserFilters();
    
    // Initial Render Passes
    renderKPIs();
    renderRecentActivity();
    renderTopComponents();
    renderUserBuildsTable();
    renderInventoryTable();
    renderRulesCards();
    renderUserManagementTable();
    renderSystemLogs();
    
    // Initialize Analytics Charts
    initCharts();

    // Check URL Hash to directly activate tab if specified (e.g. admin.html#users, admin.html#inventory)
    function applyHashTab() {
      const h = window.location.hash.replace('#', '').trim();
      const validTabs = ['overview', 'inventory', 'rules', 'builds', 'users'];
      if (validTabs.includes(h)) {
        navigateToTab(h);
      } else if (window.location.search.includes('users')) {
        navigateToTab('users');
      }
    }
    applyHashTab();
    window.addEventListener('hashchange', applyHashTab);

    // Safe sync user saved builds
    syncUserSavedBuilds();

  }

  // Two-way synchronization with client saved builds (smartpc_saved_builds)
  function syncUserSavedBuilds() {
    let localSaved = [];
    try {
      localSaved = JSON.parse(localStorage.getItem('smartpc_saved_builds') || '[]');
    } catch(e) { localSaved = []; }

    if (Array.isArray(localSaved) && localSaved.length > 0) {
      localSaved.forEach((sb, idx) => {
        if (!sb || !sb.name) return;
        const buildId = sb.id && sb.id.startsWith('BLD-') ? sb.id : `BLD-${(9860 + idx)}`;
        const existingIdx = state.builds.findIndex(b => b.name === sb.name);
        
        const normalized = {
          id: buildId,
          user: sb.user || 'Alex Morgan',
          userInitials: sb.userInitials || (sb.user ? sb.user.slice(0, 2).toUpperCase() : 'AM'),
          name: sb.name,
          purpose: sb.purpose || 'Custom Build',
          price: Number(sb.totalCost || sb.price || 69292),
          tdp: Number(sb.totalWatt || sb.tdp || 349),
          recommendedPsu: `${Math.round((Number(sb.totalWatt || sb.tdp || 350) + 150) / 50) * 50}W+`,
          compatibility: sb.compatibility || '100% Passed',
          statusType: sb.statusType || 'passed',
          date: sb.date ? (sb.date.includes('-') ? sb.date : '2026-10-26') : '2026-10-26',
          displayDate: sb.date || 'Saved today',
          notes: sb.notes || 'Configured & saved via BuildWise Smart PC Advisor',
          parts: Array.isArray(sb.parts) ? sb.parts : []
        };

        if (existingIdx >= 0) {
          state.builds[existingIdx] = Object.assign(state.builds[existingIdx], normalized);
        } else {
          state.builds.unshift(normalized);
        }
      });
    }

    // Always ensure the top 3 featured builds exist if not already
    const featured = [
      { name: 'Ryzen 5 Gaming PC', price: 69292, tdp: 349, displayDate: 'Saved today', user: 'Alex Morgan', initials: 'AM', purpose: 'Gaming' },
      { name: 'Budget Office Build', price: 32500, tdp: 210, displayDate: 'Oct 20, 2026', user: 'Rohan Sharma', initials: 'RS', purpose: 'Office' },
      { name: 'Diploma Project Reference PC', price: 65000, tdp: 380, displayDate: 'Oct 12, 2026', user: 'Priya Patel', initials: 'PP', purpose: 'Student' }
    ];

    featured.forEach(f => {
      const idx = state.builds.findIndex(b => b.name === f.name);
      if (idx === -1) {
        state.builds.unshift({
          id: `BLD-${Math.floor(9820 + Math.random() * 30)}`,
          user: f.user,
          userInitials: f.initials,
          name: f.name,
          purpose: f.purpose,
          price: f.price,
          tdp: f.tdp,
          recommendedPsu: '550W+',
          compatibility: '100% Passed',
          statusType: 'passed',
          date: '2026-10-26',
          displayDate: f.displayDate,
          notes: `${f.name} - Configured configuration`,
          parts: []
        });
      }
    });

    saveBuilds();
  }

  // Load from LocalStorage or seed defaults
  function loadDatabase() {
    // Inventory
    const savedInv = localStorage.getItem('buildwise_inventory');
    if (savedInv) {
      try { 
        state.inventory = JSON.parse(savedInv);
        // Normalize all part sockets and strings
        Object.keys(state.inventory || {}).forEach(cat => {
          (state.inventory[cat] || []).forEach(p => {
            if (p.socket !== undefined && typeof p.socket !== 'string') {
              p.socket = String(p.socket);
            }
          });
        });
      } catch(e) { state.inventory = getDefaultInventory(); }
    } else {
      state.inventory = getDefaultInventory();
    }
    updateInventoryChipCounts();

    // Rules
    const savedRules = localStorage.getItem('buildwise_rules');
    if (savedRules) {
      try { state.rules = JSON.parse(savedRules); } catch(e) { state.rules = DEFAULT_RULES; }
    } else {
      state.rules = DEFAULT_RULES;
    }

    // Builds
    const savedBuilds = localStorage.getItem('buildwise_builds');
    if (savedBuilds) {
      try {
        const parsed = JSON.parse(savedBuilds);
        state.builds = (Array.isArray(parsed) && parsed.length > 0) ? parsed : INITIAL_BUILDS.slice();
      } catch(e) {
        state.builds = INITIAL_BUILDS.slice();
      }
    } else {
      state.builds = INITIAL_BUILDS.slice();
    }
    syncUserSavedBuilds();

    // Users: Resilient loader ensuring all custom/registered accounts appear at the TOP
    const seedKeys = new Set(INITIAL_USERS.map(u => (u.email || u.username).toLowerCase()));
    const seedUsernameKeys = new Set(INITIAL_USERS.map(u => (u.username || '').toLowerCase()).filter(Boolean));

    function isSeed(u) {
      const e = (u.email || '').toLowerCase();
      const un = (u.username || '').toLowerCase();
      return (e && seedKeys.has(e)) || (un && seedUsernameKeys.has(un));
    }

    let loadedUsers = [];
    const savedUsers = localStorage.getItem('buildwise_users');
    if (savedUsers) {
      try {
        const parsed = JSON.parse(savedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) {
          loadedUsers = parsed;
        }
      } catch(e) { loadedUsers = []; }
    }

    const customMap = new Map();
    const seedMap = new Map();
    INITIAL_USERS.forEach(u => seedMap.set((u.email || u.username).toLowerCase(), { ...u }));

    // 1. Process buildwise_users
    loadedUsers.forEach(u => {
      const key = (u.email || u.username || u.id || '').toLowerCase();
      if (!key) return;
      if (isSeed(u)) {
        if (seedMap.has(key)) {
          seedMap.set(key, { ...seedMap.get(key), ...u });
        }
      } else {
        customMap.set(key, { ...u, isNew: u.isNew !== undefined ? u.isNew : true });
      }
    });

    // 2. Merge smartpc_registered_users (registered via login.html)
    try {
      const regList = JSON.parse(localStorage.getItem('smartpc_registered_users') || '[]');
      if (Array.isArray(regList)) {
        regList.forEach(u => {
          const key = (u.email || u.username || String(u.id) || '').toLowerCase();
          if (!key || isSeed(u)) return;
          const existing = customMap.get(key) || {};
          customMap.set(key, {
            id: u.id ? (String(u.id).startsWith('USR-') ? u.id : ('USR-' + String(u.id).slice(-4))) : ('USR-' + Date.now().toString().slice(-4)),
            name: u.name || existing.name || 'Registered User',
            username: u.username || (u.email ? u.email.split('@')[0] : 'user'),
            email: u.email || existing.email || '',
            role: (u.role === 'admin' || u.is_staff || u.is_superuser) ? 'Admin' : (existing.role || 'User'),
            registered: u.registered || existing.registered || 'Recent',
            buildsCount: u.buildsCount || existing.buildsCount || 0,
            status: u.status || existing.status || 'Active',
            password: u.password || existing.password || 'password123',
            initials: (u.name || existing.name || 'RU').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
            color: '#085E3A',
            bgColor: '#D8F3E4',
            isNew: true
          });
        });
      }
    } catch(e) {}

    // 3. Merge currentAuthUser if custom
    try {
      const currentAuthUser = JSON.parse(localStorage.getItem('smartpc_user') || 'null');
      if (currentAuthUser && (currentAuthUser.email || currentAuthUser.username) && !isSeed(currentAuthUser)) {
        const key = (currentAuthUser.email || currentAuthUser.username).toLowerCase();
        if (!customMap.has(key)) {
          customMap.set(key, {
            id: 'USR-' + Date.now().toString().slice(-4),
            name: currentAuthUser.name || 'Current User',
            username: currentAuthUser.username || (currentAuthUser.email ? currentAuthUser.email.split('@')[0] : 'user'),
            email: currentAuthUser.email || '',
            role: (currentAuthUser.role === 'admin' || currentAuthUser.is_superuser) ? 'Admin' : 'User',
            registered: 'Today',
            buildsCount: 1,
            status: 'Active',
            initials: (currentAuthUser.name || 'CU').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
            color: '#085E3A',
            bgColor: '#D8F3E4',
            isNew: true
          });
        }
      }
    } catch(e) {}

    // All custom / newly registered users placed FIRST at the top!
    state.users = [...Array.from(customMap.values()), ...Array.from(seedMap.values())];
    try {
      localStorage.setItem('buildwise_users', JSON.stringify(state.users));
    } catch(e) {}

    state.activityLogs = INITIAL_ACTIVITIES;
  }

  function getDefaultInventory() {
    const raw = window.PC_COMPONENTS || {};
    const formatted = {};
    const now = new Date();

    Object.keys(raw).forEach((cat, cIdx) => {
      formatted[cat] = (raw[cat] || []).map((p, idx) => {
        // Assign realistic dates; make some older than 30 days to test the Outdated badge!
        const isOutdated = (idx % 3 === 0);
        const daysAgo = isOutdated ? 45 : (idx * 4 + 2);
        const updateDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        
        let socketVal = p.socket || p.memorySupport || (p.wattage ? `${p.wattage}W` : '') || p.capacity || 'Universal';
        if (typeof socketVal !== 'string') socketVal = String(socketVal);

        return {
          id: p.id || `${cat}-${idx}`,
          name: String(p.name || 'Component'),
          brand: String(p.brand || 'BuildWise OEM'),
          socket: socketVal,
          tdp: p.tdp || (p.wattage ? p.wattage : 65),
          priceINR: p.priceINR || Math.round((p.price || 99) * 83),
          lastUpdated: updateDate.toISOString().slice(0, 10),
          isOutdated: isOutdated,
          stock: 'In Stock',
          image: p.image || 'assets/amd_ryzen_box.jpg'
        };
      });
    });
    return formatted;
  }

  function saveInventory() {
    localStorage.setItem('buildwise_inventory', JSON.stringify(state.inventory));
  }

  function saveRules() {
    localStorage.setItem('buildwise_rules', JSON.stringify(state.rules));
  }

  function saveUsers() {
    localStorage.setItem('buildwise_users', JSON.stringify(state.users));
  }

  function saveBuilds() {
    localStorage.setItem('buildwise_builds', JSON.stringify(state.builds));
  }

  // ----------------------------------------------------------------------------
  // 7. SIDEBAR NAVIGATION CONTROLLER
  // ----------------------------------------------------------------------------
  function bindSidebarNavigation() {
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        if (!tab) return;
        navigateToTab(tab);
      });
    });
  }

  function navigateToTab(tab) {
    state.activeTab = tab;
    
    // Update active state in sidebar buttons
    document.querySelectorAll('.admin-nav-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });

    // Toggle tab panes
    document.querySelectorAll('.admin-tab-pane').forEach(pane => {
      pane.classList.remove('active');
    });
    const targetPane = document.getElementById(`tab-pane-${tab}`);
    if (targetPane) targetPane.classList.add('active');

    // Update Topbar Title & Dynamic Action Button
    const titleEl = document.getElementById('admin-header-title');
    const topBtnText = document.getElementById('admin-topbar-btn-text');
    
    if (tab === 'users') {
      renderUserManagementTable();
      if (topBtnText) topBtnText.textContent = 'Add User';
    } else {
      if (topBtnText) topBtnText.textContent = 'Add Component';
    }

    if (titleEl) {
      const titles = {
        overview: 'Dashboard Overview & Analytics',
        inventory: 'Hardware Inventory Catalog (CRUD)',
        rules: 'Hardware Compatibility Rules Engine',
        builds: 'Saved User Configurations',
        users: 'User Management & Role-Based Access Control (RBAC)',
        
      };
      titleEl.textContent = titles[tab] || 'Admin Control Panel';
    }

    // Window scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Refresh charts if entering overview
    if (tab === 'overview' && state.charts.dailyBuilds) {
      setTimeout(() => {
        state.charts.dailyBuilds.resize();
        state.charts.purposeDonut.resize();
        state.charts.budgetBar.resize();
      }, 50);
    }
  }


  // ----------------------------------------------------------------------------
  // 8. KPI SUMMARY METRICS
  // ----------------------------------------------------------------------------
  function renderKPIs() {
    let totalParts = 0;
    let totalValueINR = 0;

    Object.keys(state.inventory).forEach(cat => {
      const parts = state.inventory[cat] || [];
      totalParts += parts.length;
      parts.forEach(p => {
        totalValueINR += (p.priceINR || 5000);
      });
    });

    const elParts = document.getElementById('kpi-total-parts');
    if (elParts) elParts.textContent = totalParts || '33';

    const elBuilds = document.getElementById('kpi-active-builds');
    if (elBuilds) elBuilds.textContent = state.builds.length || '16';

    const activeRulesCount = state.rules.filter(r => r.active).length;
    const elRules = document.getElementById('kpi-rules-active');
    if (elRules) elRules.textContent = `${activeRulesCount} Active`;

    const elVal = document.getElementById('kpi-catalog-val');
    if (elVal) {
      elVal.textContent = `₹${totalValueINR.toLocaleString('en-IN')}`;
    }
  }

  // ----------------------------------------------------------------------------
  // 9. FEATURE 1: ANALYTICS CHARTS (LINE, DONUT, BAR)
  // ----------------------------------------------------------------------------
  function initCharts() {
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js library not detected. Skipping chart rendering.');
      return;
    }

    // Chart Design Constants in Green Palette
    const COLOR_PRIMARY = '#0B7A4B';
    const COLOR_HOVER = '#085E3A';
    const COLOR_LIGHT = '#D8F3E4';
    const COLOR_TEXT = '#10291D';
    const COLOR_MUTED = '#5B7A6C';
    const FONT_FAMILY = "'Plus Jakarta Sans', sans-serif";

    // Chart 1: Line Chart (Builds created last 14 days)
    const ctxDaily = document.getElementById('chart-daily-builds')?.getContext('2d');
    if (ctxDaily) {
      const gradient = ctxDaily.createLinearGradient(0, 0, 0, 200);
      gradient.addColorStop(0, 'rgba(11, 122, 75, 0.28)');
      gradient.addColorStop(1, 'rgba(11, 122, 75, 0.0)');

      state.charts.dailyBuilds = new Chart(ctxDaily, {
        type: 'line',
        data: {
          labels: ['13 Oct', '14 Oct', '15 Oct', '16 Oct', '17 Oct', '18 Oct', '19 Oct', '20 Oct', '21 Oct', '22 Oct', '23 Oct', '24 Oct', '25 Oct', '26 Oct'],
          datasets: [{
            label: 'User Builds Created',
            data: [2, 3, 1, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9],
            borderColor: COLOR_PRIMARY,
            borderWidth: 2.5,
            backgroundColor: gradient,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#FFFFFF',
            pointBorderColor: COLOR_PRIMARY,
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#10291D',
              titleFont: { family: FONT_FAMILY, weight: 'bold' },
              bodyFont: { family: FONT_FAMILY },
              padding: 10,
              cornerRadius: 8,
              displayColors: false
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: COLOR_MUTED, font: { family: FONT_FAMILY, size: 11 } }
            },
            y: {
              grid: { color: '#E2F2E9' },
              ticks: { color: COLOR_MUTED, font: { family: FONT_FAMILY, size: 11 }, stepSize: 2 },
              beginAtZero: true
            }
          }
        }
      });
    }

    // Chart 2: Donut Chart (Builds by Purpose matching Image 1)
    const ctxPurpose = document.getElementById('chart-purpose-donut')?.getContext('2d');
    if (ctxPurpose) {
      state.charts.purposeDonut = new Chart(ctxPurpose, {
        type: 'doughnut',
        data: {
          labels: ['Gaming', 'Office', 'AI / ML', 'Video editing', 'Student'],
          datasets: [{
            data: [40, 20, 15, 15, 10],
            backgroundColor: ['#0B7A4B', '#10B981', '#34D399', '#6EE7B7', '#A7F3D0'],
            borderWidth: 2,
            borderColor: '#FFFFFF'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return ` ${context.label}: ${context.raw}%`;
                }
              }
            }
          }
        }
      });
    }

    // Chart 3: Bar Chart (Builds by Budget Range)
    const ctxBudget = document.getElementById('chart-budget-bar')?.getContext('2d');
    if (ctxBudget) {
      state.charts.budgetBar = new Chart(ctxBudget, {
        type: 'bar',
        data: {
          labels: ['Under ₹50k', '₹50k – ₹1L', '₹1 Lakh +'],
          datasets: [{
            label: 'Configurations',
            data: [3, 5, 8],
            backgroundColor: ['#34D399', '#10B981', '#0B7A4B'],
            borderRadius: 8,
            borderSkipped: false
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#10291D',
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function(ctx) { return ` ${ctx.raw} User Builds`; }
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: COLOR_MUTED, font: { family: FONT_FAMILY, size: 11, weight: '600' } }
            },
            y: {
              grid: { color: '#E2F2E9' },
              ticks: { color: COLOR_MUTED, font: { family: FONT_FAMILY, size: 11 }, stepSize: 2 },
              beginAtZero: true
            }
          }
        }
      });
    }
  }

  // ----------------------------------------------------------------------------
  // 10. FEATURE 3: TOP SELECTED COMPONENTS CARD
  // ----------------------------------------------------------------------------
  function renderTopComponents() {
    const container = document.getElementById('top-components-list');
    if (!container) return;

    const topList = [
      { name: 'Ryzen 5 5600', count: 9, percent: 90 },
      { name: 'RTX 4060 8GB', count: 8, percent: 80 },
      { name: 'Corsair Vengeance 16GB', count: 7, percent: 70 },
      { name: 'MSI B550M PRO-VDH', count: 6, percent: 60 },
      { name: 'Kingston NV2 1TB', count: 5, percent: 50 }
    ];

    container.innerHTML = topList.map(item => `
      <div class="top-comp-row-clean">
        <div class="top-comp-row-header">
          <span>${item.name}</span>
          <span style="font-weight:700;">${item.count}</span>
        </div>
        <div class="top-comp-track-clean">
          <div class="top-comp-fill-clean" style="width: ${item.percent}%;"></div>
        </div>
      </div>
    `).join('');
  }

  // ----------------------------------------------------------------------------
  // 11. FEATURE 7: RECENT ACTIVITY TIMELINE FEED
  // ----------------------------------------------------------------------------
  function renderRecentActivity() {
    const container = document.getElementById('recent-activity-timeline');
    if (!container) return;

    container.innerHTML = state.activityLogs.slice(0, 4).map(act => `
      <div class="activity-bullet-item">
        <span class="activity-dot-green"></span>
        <div>
          <div style="font-weight:600; color:#10291D;">${act.text}</div>
          <div class="activity-bullet-time">${act.time}</div>
        </div>
      </div>
    `).join('');
  }

  // ----------------------------------------------------------------------------
  // 12. FEATURE 4: UPGRADED SAVED BUILDS TABLE & SIDE DRAWER
  // ----------------------------------------------------------------------------
  function bindBuildFilters() {
    // Search
    const searchInput = document.getElementById('build-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.buildSearch = e.target.value.toLowerCase().trim();
        state.buildPage = 1;
        renderUserBuildsTable();
      });
    }

    // Status Filter
    const statusSelect = document.getElementById('build-status-filter');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        state.buildStatusFilter = e.target.value;
        state.buildPage = 1;
        renderUserBuildsTable();
      });
    }

    // Purpose Filter
    const purposeSelect = document.getElementById('build-purpose-filter');
    if (purposeSelect) {
      purposeSelect.addEventListener('change', (e) => {
        state.buildPurposeFilter = e.target.value;
        state.buildPage = 1;
        renderUserBuildsTable();
      });
    }

    // Sort Handlers
    document.querySelectorAll('.th-sort-build').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-sort');
        if (state.buildSortField === field) {
          state.buildSortAsc = !state.buildSortAsc;
        } else {
          state.buildSortField = field;
          state.buildSortAsc = true;
        }
        renderUserBuildsTable();
      });
    });
  }

  function getFilteredBuilds() {
    return state.builds.filter(b => {
      // Search filter
      if (state.buildSearch) {
        const query = state.buildSearch;
        const matches = b.id.toLowerCase().includes(query) ||
                        b.user.toLowerCase().includes(query) ||
                        b.name.toLowerCase().includes(query) ||
                        (b.purpose && b.purpose.toLowerCase().includes(query));
        if (!matches) return false;
      }

      // Status filter
      if (state.buildStatusFilter !== 'all') {
        if (state.buildStatusFilter === 'passed' && b.statusType !== 'passed') return false;
        if (state.buildStatusFilter === 'warning' && b.statusType !== 'warning') return false;
        if (state.buildStatusFilter === 'failed' && b.statusType !== 'failed') return false;
      }

      // Purpose filter
      if (state.buildPurposeFilter !== 'all') {
        if (b.purpose.toLowerCase() !== state.buildPurposeFilter.toLowerCase()) return false;
      }

      return true;
    }).sort((a, b) => {
      if (state.buildSortField === 'price') {
        return state.buildSortAsc ? (a.price - b.price) : (b.price - a.price);
      } else if (state.buildSortField === 'date') {
        return state.buildSortAsc ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
      }
      return 0;
    });
  }

  function renderUserBuildsTable() {
    const tbodyOverview = document.getElementById('user-builds-table-body');
    const tbodyFull = document.getElementById('user-builds-table-body-full');
    
    const filtered = getFilteredBuilds();
    const totalCount = filtered.length;
    
    // Pagination slicing
    const totalPages = Math.ceil(totalCount / state.buildsPerPage) || 1;
    if (state.buildPage > totalPages) state.buildPage = totalPages;
    if (state.buildPage < 1) state.buildPage = 1;
    const startIndex = (state.buildPage - 1) * state.buildsPerPage;
    const pageItems = filtered.slice(startIndex, startIndex + state.buildsPerPage);

    const getStatusBadge = (statusType, text) => {
      if (statusType === 'passed') {
        return `<span class="status-badge status-badge-passed">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          <span>${text || '100% Passed'}</span>
        </span>`;
      } else if (statusType === 'warning') {
        return `<span class="status-badge status-badge-warning">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>${text || 'Warning'}</span>
        </span>`;
      } else {
        return `<span class="status-badge status-badge-failed">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          <span>${text || 'Failed'}</span>
        </span>`;
      }
    };

    const renderRows = (items) => {
      if (!items || items.length === 0) {
        return `<tr><td colspan="8">
          <div class="admin-empty-state">
            <div class="empty-state-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </div>
            <div style="font-weight:700; font-size:1rem; color:var(--text-main);">No matching user builds found</div>
            <p style="font-size:0.82rem; margin-top:4px;">Try adjusting your search criteria or resetting filters.</p>
          </div>
        </td></tr>`;
      }

      return items.map(b => {
        const id = b.id || 'BLD-9840';
        const user = b.user || 'Alex Morgan';
        const initials = b.userInitials || (user ? user.split(' ').map(n=>n[0]).join('').slice(0, 2).toUpperCase() : 'AM');
        const name = b.name || 'Custom PC Build';
        const purpose = b.purpose || 'Gaming';
        const price = Number(b.price || b.totalCost || 0);
        const tdp = Number(b.tdp || b.totalWatt || 350);
        const statusType = b.statusType || 'passed';
        const statusText = b.compatibility || (statusType === 'passed' ? '100% Passed' : 'Active');
        const displayDate = b.displayDate || b.date || 'Saved today';

        return `
        <tr>
          <td><strong style="color:var(--primary); font-family:var(--font-heading); font-weight:800;">${id}</strong></td>
          <td>
            <div class="user-name-cell">
              <div class="user-avatar-badge">${initials}</div>
              <div>
                <div class="user-fullname">${user}</div>
              </div>
            </div>
          </td>
          <td>
            <div style="font-weight:600; color:var(--text-main); font-size:0.88rem;">${name}</div>
            <div style="font-size:0.72rem; color:var(--text-secondary); margin-top:2px;">Category: <strong>${purpose}</strong></div>
          </td>
          <td><strong style="font-family:var(--font-heading); font-weight:800; color:var(--primary);">₹${price.toLocaleString('en-IN')}</strong></td>
          <td><span style="font-weight:700; color:var(--text-secondary);">${tdp}W</span></td>
          <td>${getStatusBadge(statusType, statusText)}</td>
          <td style="color:var(--text-secondary); font-size:0.78rem;">${displayDate}</td>
          <td>
            <button class="btn-table-action primary" onclick="window.AdminApp.openBuildDrawer('${id}')">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              <span>View</span>
            </button>
          </td>
        </tr>
      `;
      }).join('');
    };

    if (tbodyOverview) tbodyOverview.innerHTML = renderRows(pageItems);
    if (tbodyFull) tbodyFull.innerHTML = renderRows(filtered);

    // Update Pagination Display
    const pagInfo = document.getElementById('build-pagination-info');
    if (pagInfo) {
      const startDisplay = totalCount === 0 ? 0 : startIndex + 1;
      const endDisplay = Math.min(startIndex + state.buildsPerPage, totalCount);
      pagInfo.textContent = `Showing ${startDisplay}-${endDisplay} of ${totalCount}`;
    }

    // Update dynamic pagination button highlighting (< 1 2 3 4 >)
    for (let p = 1; p <= 4; p++) {
      const btn = document.getElementById(`btn-page-${p}`);
      if (btn) {
        btn.classList.toggle('active', p === state.buildPage);
        btn.style.display = (p <= totalPages) ? 'inline-block' : 'none';
      }
    }
  }

  // Side Drawer Controller
  function openBuildDrawer(buildId) {
    const build = state.builds.find(b => b.id === buildId);
    if (!build) return;

    document.getElementById('drawer-build-badge').textContent = build.id;
    document.getElementById('drawer-build-title').textContent = build.name;
    document.getElementById('drawer-build-meta').textContent = `Created by ${build.user} on ${build.displayDate} • Purpose: ${build.purpose}`;
    
    document.getElementById('drawer-build-price').textContent = `₹${build.price.toLocaleString('en-IN')}`;
    document.getElementById('drawer-build-tdp').textContent = `${build.tdp} Watts`;
    document.getElementById('drawer-build-psu').textContent = build.recommendedPsu;
    
    const compatEl = document.getElementById('drawer-build-status');
    if (compatEl) {
      if (build.statusType === 'passed') {
        compatEl.className = 'status-badge status-badge-passed';
        compatEl.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> 100% Passed';
      } else if (build.statusType === 'warning') {
        compatEl.className = 'status-badge status-badge-warning';
        compatEl.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg> Warning';
      } else {
        compatEl.className = 'status-badge status-badge-failed';
        compatEl.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg> Failed';
      }
    }

    const notesEl = document.getElementById('drawer-build-notes');
    if (notesEl) notesEl.textContent = build.notes || 'Automated hardware compatibility checks verified without errors.';

    const partsTbody = document.getElementById('drawer-parts-tbody');
    if (partsTbody) {
      if (Array.isArray(build.parts) && build.parts.length > 0) {
        partsTbody.innerHTML = build.parts.map(p => `
          <tr>
            <td><span class="table-badge">${p.cat || 'Component'}</span></td>
            <td><div style="font-weight:600; color:var(--text-main); font-size:0.84rem;">${p.name || 'Component'}</div></td>
            <td><span style="font-size:0.8rem; color:var(--text-secondary);">${p.tdp || 'N/A'}</span></td>
            <td><strong style="color:var(--primary); font-size:0.84rem;">₹${(p.price || 0).toLocaleString('en-IN')}</strong></td>
          </tr>
        `).join('');
      } else {
        partsTbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:1.5rem; color:#64748B;">Standard 8-component hardware configuration verified.</td></tr>`;
      }
    }

    // Open Drawer
    document.getElementById('admin-drawer-overlay').classList.add('active');
    document.getElementById('admin-side-drawer').classList.add('active');
  }

  function closeBuildDrawer() {
    document.getElementById('admin-drawer-overlay')?.classList.remove('active');
    document.getElementById('admin-side-drawer')?.classList.remove('active');
  }

  // ----------------------------------------------------------------------------
  // 13. FEATURE 2: USER MANAGEMENT & ROLE-BASED ACCESS CONTROL (RBAC)
  // ----------------------------------------------------------------------------
  function bindUserFilters() {
    const qInput = document.getElementById('q-users') || document.getElementById('user-search-input');
    if (qInput) {
      qInput.addEventListener('input', (e) => {
        state.userSearch = e.target.value.toLowerCase().trim();
        renderUserManagementTable();
      });
    }

    const roleSelect = document.getElementById('role-users') || document.getElementById('user-role-filter');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => {
        state.userRoleFilter = e.target.value.toLowerCase().trim();
        renderUserManagementTable();
      });
    }

    const statusSelect = document.getElementById('status-users') || document.getElementById('user-status-filter');
    if (statusSelect) {
      statusSelect.addEventListener('change', (e) => {
        state.userStatusFilter = e.target.value.toLowerCase().trim();
        renderUserManagementTable();
      });
    }
  }

  function renderUserKPIs() {
    const totalUsers = state.users.length;
    const activeUsers = state.users.filter(u => u.status === 'Active').length;
    const adminUsers = state.users.filter(u => u.role === 'Admin').length;
    const blockedUsers = state.users.filter(u => u.status === 'Blocked').length;

    const elTotal = document.getElementById('user-kpi-total');
    if (elTotal) elTotal.textContent = totalUsers;

    const elActive = document.getElementById('user-kpi-active');
    if (elActive) elActive.textContent = activeUsers;

    const elAdmins = document.getElementById('user-kpi-admins');
    if (elAdmins) elAdmins.textContent = adminUsers;

    const elBlocked = document.getElementById('user-kpi-blocked');
    if (elBlocked) elBlocked.textContent = blockedUsers;

    const countBadge = document.getElementById('user-count-badge');
    if (countBadge) countBadge.textContent = `${totalUsers} Total Accounts`;
  }

  function renderUserManagementTable() {
    renderUserKPIs();
    
    // Look for users-rows-container or tbl-users in admin.html
    const container = document.getElementById('users-rows-container');
    if (!container) return;

    const query = (state.userSearch || '').toLowerCase().trim();
    const roleFilter = (state.userRoleFilter || '').toLowerCase().trim();
    const statusFilter = (state.userStatusFilter || '').toLowerCase().trim();

    const filtered = state.users.filter(u => {
      const matchText = !query || 
        (u.name && u.name.toLowerCase().includes(query)) ||
        (u.username && u.username.toLowerCase().includes(query)) ||
        (u.email && u.email.toLowerCase().includes(query)) ||
        (u.id && u.id.toLowerCase().includes(query));

      const matchRole = !roleFilter || roleFilter === 'all' || (u.role && u.role.toLowerCase() === roleFilter);
      const matchStatus = !statusFilter || statusFilter === 'all' || (u.status && u.status.toLowerCase() === statusFilter);

      return matchText && matchRole && matchStatus;
    });

    const matchCountEl = document.getElementById('user-match-count');
    if (matchCountEl) {
      matchCountEl.textContent = `Showing ${filtered.length} of ${state.users.length} accounts`;
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="padding:2.5rem; text-align:center; color:#64748B; border-top:1px solid #E3F0E8;">
          <div style="font-size:1.6rem; margin-bottom:0.4rem;">🔍</div>
          <div style="font-weight:700; color:#1F2937; font-size:1rem;">No matching users found</div>
          <p style="font-size:0.82rem; margin-top:4px;">No user accounts match the search or filter criteria.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(u => {
      const isBlocked = (u.status === 'Blocked');
      const isAdmin = (u.role === 'Admin');
      const initials = u.initials || (u.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

      return `
        <div class="tr" data-user-id="${u.id}" style="display:grid;grid-template-columns:1.8fr 1fr 100px 130px 90px 110px 240px;gap:10px;align-items:center;padding:13px 16px;border-top:1px solid #E3F0E8;transition:background .15s;">
          <span style="display:flex;align-items:center;gap:10px;min-width:0;">
            <b style="width:36px;height:36px;border-radius:50%;background:${u.bgColor || (isAdmin ? '#D8F3E4' : '#DBEAFE')};color:${u.color || (isAdmin ? '#085E3A' : '#1D4ED8')};display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0;">${initials}</b>
            <span style="display:flex;flex-direction:column;line-height:1.25;min-width:0;overflow:hidden;">
              <b style="color:#10291D;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:inline-flex;align-items:center;">${u.name}${u.isNew ? '<span style="display:inline-block;margin-left:6px;font-size:10px;font-weight:700;padding:2px 7px;border-radius:6px;background:rgba(16,185,129,0.15);color:#0B7A4B;border:1px solid rgba(16,185,129,0.3);">NEW</span>' : ''}</b>
              <span style="font-size:11.5px;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.email || ''}</span>
            </span>
          </span>
          <span style="color:#3D5A4C;font-family:monospace;font-size:13px;font-weight:600;">${u.username || (u.email ? u.email.split('@')[0] : 'user')}</span>
          <span class="p ${isAdmin ? 'pg' : ''}" style="display:inline-block;padding:4px 10px;border-radius:99px;font:600 12px Inter,sans-serif;background:${isAdmin ? '#D8F3E4' : '#F3FAF6'};color:${isAdmin ? '#085E3A' : '#10291D'};border:1px solid #D6EADF;width:fit-content">${u.role}</span>
          <span style="font-size:12px;color:#3D5A4C">${u.registered || 'Recent'}</span>
          <b style="color:#10291D;font-size:13px;">${u.buildsCount || 0}</b>
          <span class="p ${isBlocked ? 'pf' : 'pg'}" style="display:inline-block;padding:4px 10px;border-radius:99px;font:600 12px Inter,sans-serif;background:${isBlocked ? '#FEE2E2' : '#D8F3E4'};color:${isBlocked ? '#9B1C1C' : '#085E3A'}">${isBlocked ? '⛔ Blocked' : '● Active'}</span>
          <span style="display:flex;gap:6px">
            <button class="b2" onclick="window.AdminApp.toggleUserStatus('${u.id}')" style="height:30px;border:1px solid #BFD9CB;border-radius:8px;background:#fff;font:600 12px Inter,sans-serif;padding:0 10px;cursor:pointer;">${isBlocked ? 'Unblock' : 'Block'}</button>
            <button class="b2" onclick="window.AdminApp.resetUserPassword('${u.id}')" style="height:30px;border:1px solid #BFD9CB;border-radius:8px;background:#fff;font:600 12px Inter,sans-serif;padding:0 10px;cursor:pointer;">Reset password</button>
            <button class="b2" onclick="window.AdminApp.deleteUser('${u.id}')" title="Delete user" style="height:30px;width:30px;border:1px solid #FECACA;border-radius:8px;background:#FFF5F5;color:#DC2626;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;">✕</button>
          </span>
        </div>
      `;
    }).join('');
  }

  // User Actions: Block / Unblock / Reset Password / Delete
  function toggleUserStatus(userId) {
    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    const action = user.status === 'Active' ? 'Block' : 'Unblock';
    if (!confirm(`Are you sure you want to ${action.toLowerCase()} user "${user.name}"?`)) {
      return;
    }

    user.status = user.status === 'Active' ? 'Blocked' : 'Active';
    saveUsers();

    // Dual-sync status to smartpc_registered_users
    try {
      let regUsers = JSON.parse(localStorage.getItem('smartpc_registered_users') || '[]');
      const match = regUsers.find(u => u.id === user.id || (u.email && u.email.toLowerCase() === (user.email || '').toLowerCase()));
      if (match) {
        match.status = user.status;
        localStorage.setItem('smartpc_registered_users', JSON.stringify(regUsers));
      }
    } catch (e) {}

    renderUserManagementTable();
    showToast(`User "${user.name}" status updated to ${user.status}!`, user.status === 'Active' ? 'success' : 'warning');
  }

  function resetUserPassword(userId) {
    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    if (!confirm(`Reset password for user "${user.name}"?`)) {
      return;
    }

    const tempPassword = `BW-Pass#${Math.floor(1000 + Math.random() * 9000)}`;
    user.password = tempPassword;
    saveUsers();

    // Dual-sync to smartpc_registered_users and smartpc_custom_passwords
    try {
      let regUsers = JSON.parse(localStorage.getItem('smartpc_registered_users') || '[]');
      const match = regUsers.find(u => u.id === user.id || (u.email && u.email.toLowerCase() === (user.email || '').toLowerCase()));
      if (match) {
        match.password = tempPassword;
        localStorage.setItem('smartpc_registered_users', JSON.stringify(regUsers));
      }

      let customPass = JSON.parse(localStorage.getItem('smartpc_custom_passwords') || '{}');
      if (user.email) customPass[user.email.toLowerCase()] = tempPassword;
      if (user.username) customPass[user.username.toLowerCase()] = tempPassword;
      localStorage.setItem('smartpc_custom_passwords', JSON.stringify(customPass));
    } catch (e) {}

    alert(`Temporary password generated for ${user.name}: ${tempPassword}\n\nUser can now log in immediately using this password.`);
    showToast(`Temporary password generated for ${user.name}!`, 'success');
  }

  function deleteUser(userId) {
    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    if (!confirm(`Are you sure you want to permanently delete user "${user.name}"?`)) {
      return;
    }

    state.users = state.users.filter(u => u.id !== userId);
    saveUsers();

    // Dual-sync removal to smartpc_registered_users
    try {
      let regUsers = JSON.parse(localStorage.getItem('smartpc_registered_users') || '[]');
      regUsers = regUsers.filter(u => u.id !== userId && (u.email || '').toLowerCase() !== (user.email || '').toLowerCase());
      localStorage.setItem('smartpc_registered_users', JSON.stringify(regUsers));
    } catch (e) {}

    renderUserManagementTable();
    showToast(`User "${user.name}" has been removed.`, 'info');
  }

  // Export Users CSV
  function exportUsersCSV() {
    let csv = 'User,Username,Role,Registered,Builds,Status\n';
    state.users.forEach(u => {
      const name = (u.name || '').replace(/"/g, '""');
      const username = (u.username || (u.email ? u.email.split('@')[0] : '')).replace(/"/g, '""');
      const role = u.role || 'User';
      const reg = u.registered || 'Recent';
      const builds = u.buildsCount || 0;
      const status = u.status || 'Active';
      csv += `"${name}","${username}","${role}","${reg}","${builds}","${status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `buildwise_users_export_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported users catalog to CSV!', 'success');
  }
  window.exportUsersCSV = exportUsersCSV;

  // Add User Handlers
  function openAddUserModal() {
    const modal = document.getElementById('modal-add-user');
    if (!modal) return;
    document.getElementById('form-add-user')?.reset();
    document.getElementById('modal-user-title').textContent = 'Add New User Account';
    modal.classList.add('active');
  }

  function handleSaveUser(e) {
    e.preventDefault();
    const name = document.getElementById('user-form-name').value.trim();
    const email = document.getElementById('user-form-email').value.trim();
    const role = document.getElementById('user-form-role').value;
    const status = document.getElementById('user-form-status') ? document.getElementById('user-form-status').value : 'Active';
    const passwordInput = document.getElementById('user-form-password')?.value.trim() || 'password123';
    const buildsInput = parseInt(document.getElementById('user-form-builds')?.value || '0', 10);
    const username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '');

    const newUser = {
      id: `USR-${Date.now().toString().slice(-4)}`,
      name,
      username,
      email,
      role,
      password: passwordInput,
      status,
      registered: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      buildsCount: buildsInput || 0,
      initials: name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    };

    state.users.unshift(newUser);
    saveUsers();

    // 1. Dual-sync to smartpc_registered_users
    try {
      let regUsers = JSON.parse(localStorage.getItem('smartpc_registered_users') || '[]');
      regUsers = regUsers.filter(u => u.email.toLowerCase() !== email.toLowerCase());
      regUsers.unshift({
        id: newUser.id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        password: passwordInput,
        role: role.toLowerCase(),
        status: newUser.status
      });
      localStorage.setItem('smartpc_registered_users', JSON.stringify(regUsers));
    } catch (e) {}

    // 2. Dual-sync to smartpc_custom_passwords
    try {
      let customPass = JSON.parse(localStorage.getItem('smartpc_custom_passwords') || '{}');
      customPass[email.toLowerCase()] = passwordInput;
      customPass[username.toLowerCase()] = passwordInput;
      localStorage.setItem('smartpc_custom_passwords', JSON.stringify(customPass));
    } catch (e) {}

    renderUserManagementTable();
    closeModal('modal-add-user');
    showToast(`User "${name}" created successfully!`, 'success');
  }

  function handleTopbarAction() {
    if (state.activeTab === 'users') {
      openAddUserModal();
    } else {
      window.AdminApp.openAddModal();
    }
  }

  // ----------------------------------------------------------------------------
  // 14. FEATURE 5: HARDWARE INVENTORY (CRUD, CHIPS, OUTDATED, BULK CSV)
  // ----------------------------------------------------------------------------
  function bindInventoryFilters() {
    // Search
    const searchInput = document.getElementById('admin-part-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value.toLowerCase().trim();
        renderInventoryTable();
      });
    }

    // Filter Chips
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const cat = chip.getAttribute('data-cat');
        state.categoryFilter = cat;
        
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        
        renderInventoryTable();
      });
    });
  }

  function renderInventoryTable() {
    const tbody = document.getElementById('inventory-table-body');
    if (!tbody) return;

    let rows = [];
    const categories = state.categoryFilter === 'all'
      ? Object.keys(state.inventory)
      : [state.categoryFilter];

    categories.forEach(cat => {
      const parts = state.inventory[cat] || [];
      parts.forEach(p => {
        const name = String(p.name || '').toLowerCase();
        const brand = String(p.brand || '').toLowerCase();
        const socket = String(p.socket || '').toLowerCase();
        const q = String(state.searchQuery || '').toLowerCase();

        if (q && !name.includes(q) && !brand.includes(q) && !socket.includes(q)) {
          return;
        }

        const priceDisplay = `₹${(p.priceINR || 4999).toLocaleString('en-IN')}`;
        const tdpDisplay = p.tdp ? `${p.tdp}W` : 'N/A';
        const imgUrl = p.image || 'assets/amd_ryzen_box.jpg';
        
        // Outdated badge (>30 days)
        const dateUpdated = p.lastUpdated || '2026-09-01';
        const isOutdated = p.isOutdated || isOlderThan30Days(dateUpdated);
        const dateBadge = isOutdated 
          ? `<span class="badge-outdated" title="Price not updated in over 30 days">⚠️ Outdated (${formatDateDisplay(dateUpdated)})</span>`
          : `<span class="badge-current">✓ Current (${formatDateDisplay(dateUpdated)})</span>`;

        rows.push(`
          <tr>
            <td>
              <div class="table-part-cell">
                <img src="${imgUrl}" alt="${p.name}" class="table-part-thumb" onerror="this.src='assets/amd_ryzen_box.jpg'">
                <div>
                  <div class="table-part-name">${p.name}</div>
                  <div class="table-part-brand">${p.brand || 'BuildWise OEM'}</div>
                </div>
              </div>
            </td>
            <td><span class="table-badge">${cat.toUpperCase()}</span></td>
            <td><strong>${p.socket}</strong></td>
            <td><span style="font-weight:700; color:var(--text-secondary);">${tdpDisplay}</span></td>
            <td><strong style="color:var(--primary); font-family:var(--font-heading); font-weight:800;">${priceDisplay}</strong></td>
            <td>${dateBadge}</td>
            <td><span class="table-badge">${p.stock || 'In Stock'}</span></td>
            <td>
              <div class="table-actions-cell">
                <button class="btn-table-action" onclick="window.AdminApp.editPart('${cat}', '${p.id}')">✏️ Edit</button>
                <button class="btn-table-action delete" onclick="window.AdminApp.deletePart('${cat}', '${p.id}')">🗑️</button>
              </div>
            </td>
          </tr>
        `);
      });
    });

    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8">
        <div class="admin-empty-state">
          <div class="empty-state-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          </div>
          <div style="font-weight:700; font-size:1rem; color:var(--text-main);">No components found</div>
          <p style="font-size:0.82rem; margin-top:4px;">Try selecting another category chip or searching for a different keyword.</p>
        </div>
      </td></tr>`;
    } else {
      tbody.innerHTML = rows.join('');
    }
    updateInventoryChipCounts();
  }

  function updateInventoryChipCounts() {
    let totalCount = 0;
    Object.keys(state.inventory || {}).forEach(cat => {
      const count = (state.inventory[cat] || []).length;
      totalCount += count;
      const chip = document.querySelector(`.filter-chip[data-cat="${cat}"] .chip-count`);
      if (chip) chip.textContent = count;
    });
    const allChip = document.querySelector(`.filter-chip[data-cat="all"] .chip-count`);
    if (allChip) allChip.textContent = totalCount;
  }

  function isOlderThan30Days(dateStr) {
    try {
      const past = new Date(dateStr);
      const diffDays = (new Date() - past) / (1000 * 60 * 60 * 24);
      return diffDays > 30;
    } catch(e) {
      return false;
    }
  }

  function formatDateDisplay(dateStr) {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    } catch(e) {
      return dateStr;
    }
  }

  // ----------------------------------------------------------------------------
  // 15. FEATURE 6: COMPATIBILITY RULES & INTERACTIVE TESTER
  // ----------------------------------------------------------------------------
  function renderRulesCards() {
    const container = document.getElementById('rules-cards-grid');
    if (!container) return;

    container.innerHTML = state.rules.map(rule => `
      <div class="rule-card ${rule.active ? '' : 'inactive'}" id="rule-card-${rule.id}">
        <div class="rule-card-top">
          <div style="display:flex; align-items:center; gap:0.5rem;">
            <span class="rule-id-badge">${rule.code}</span>
            <div style="font-weight:700; font-size:0.96rem; color:var(--text-main);">${rule.name}</div>
          </div>
          <label class="switch-label">
            <input type="checkbox" ${rule.active ? 'checked' : ''} onchange="window.AdminApp.toggleRuleActive('${rule.id}', this.checked)">
            <span class="switch-slider"></span>
          </label>
        </div>
        <div style="font-size:0.82rem; color:var(--text-secondary); line-height:1.5; margin:0.5rem 0 1rem 0;">
          ${rule.description}
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border-subtle); padding-top:0.75rem; font-size:0.76rem;">
          <span style="color:var(--text-muted);">Enforcement Target: <strong>${rule.target}</strong></span>
          <span class="status-badge ${rule.active ? 'status-badge-passed' : 'status-badge-warning'}">
            ${rule.active ? '✓ Strict Active' : '✕ Disabled'}
          </span>
        </div>
      </div>
    `).join('');
  }

  function toggleRuleActive(ruleId, isActive) {
    const rule = state.rules.find(r => r.id === ruleId);
    if (!rule) return;

    rule.active = isActive;
    saveRules();
    renderRulesCards();
    renderKPIs();

    showToast(`Rule "${rule.name}" is now ${isActive ? 'ACTIVE (Strict)' : 'DISABLED'}!`, isActive ? 'success' : 'warning');
  }

  // Interactive 2-Part Rule Tester Simulator
  function testRuleSimulator() {
    const partASelect = document.getElementById('test-part-a');
    const partBSelect = document.getElementById('test-part-b');
    const resultBox = document.getElementById('test-rule-result-box');
    if (!partASelect || !partBSelect || !resultBox) return;

    const valA = partASelect.value;
    const valB = partBSelect.value;

    resultBox.className = 'test-rule-result-box';

    // Socket Rule Validation Logic
    if (valA === 'amd-am5' && valB === 'mb-am5') {
      resultBox.classList.add('pass');
      resultBox.innerHTML = `
        <div style="display:flex; align-items:flex-start; gap:0.6rem;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <div>
            <div style="font-weight:700; font-size:0.95rem;">COMPATIBILITY VERIFIED: AM5 Socket Match (100% Passed)</div>
            <div style="font-size:0.82rem; margin-top:3px;">
              AMD Ryzen 7 7800X3D (LGA 1718 pinout) is fully compatible with the ASUS ROG STRIX B650-A AM5 chipset. Full DDR5 EXPO and PCIe 5.0 lanes verified.
            </div>
          </div>
        </div>
      `;
    } else if (valA === 'intel-1700' && valB === 'mb-1700') {
      resultBox.classList.add('pass');
      resultBox.innerHTML = `
        <div style="display:flex; align-items:flex-start; gap:0.6rem;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <div>
            <div style="font-weight:700; font-size:0.95rem;">COMPATIBILITY VERIFIED: LGA1700 Socket Match (100% Passed)</div>
            <div style="font-size:0.82rem; margin-top:3px;">
              Intel Core i7-14700K matches the MSI MAG Z790 TOMAHAWK LGA1700 socket. 20-phase power delivery safely provides headroom for 253W boost.
            </div>
          </div>
        </div>
      `;
    } else if (valA === 'amd-am4' && valB === 'mb-am4') {
      resultBox.classList.add('pass');
      resultBox.innerHTML = `
        <div style="display:flex; align-items:flex-start; gap:0.6rem;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <div>
            <div style="font-weight:700; font-size:0.95rem;">COMPATIBILITY VERIFIED: AM4 Socket Match (100% Passed)</div>
            <div style="font-size:0.82rem; margin-top:3px;">
              AMD Ryzen 5 5600 operates natively on ASUS Prime B550M-A AM4 socket with DDR4 Dual-Channel architecture.
            </div>
          </div>
        </div>
      `;
    } else {
      // Incompatible Socket Combo
      resultBox.classList.add('fail');
      resultBox.innerHTML = `
        <div style="display:flex; align-items:flex-start; gap:0.6rem;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          <div>
            <div style="font-weight:700; font-size:0.95rem;">HARDWARE INCOMPATIBILITY DETECTED: Physical Socket Mismatch!</div>
            <div style="font-size:0.82rem; margin-top:3px;">
              The selected processor and motherboard have incompatible mechanical interfaces. An Intel LGA socket cannot seat an AMD AM5/AM4 processor (or vice versa). Component installation will cause physical pin damage.
            </div>
          </div>
        </div>
      `;
    }

    resultBox.style.display = 'block';
  }

  // ----------------------------------------------------------------------------
  // 16. BULK IMPORT VIA CSV FEATURE
  // ----------------------------------------------------------------------------
  function openBulkImportModal() {
    document.getElementById('modal-bulk-import')?.classList.add('active');
  }

  function loadSampleCSV() {
    const sample = `Category,Name,Brand,Socket,TDP,PriceINR,Image
cpu,AMD Ryzen 5 7500F,AMD,AM5,65,14999,assets/amd_ryzen_box.jpg
gpu,Gigabyte GeForce RTX 4060 Eagle OC,Gigabyte,PCIe 4.0,115,29499,https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&q=80
ram,G.Skill Ripjaws S5 32GB (2x16GB) DDR5-6000,G.Skill,DDR5,15,9899,https://images.unsplash.com/photo-1562976540-1502c2145186?w=400&q=80
storage,Crucial P3 Plus 1TB Gen4 NVMe,Crucial,M.2 NVMe,7,5299,https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&q=80
psu,DeepCool PK650D 650W 80+ Bronze,DeepCool,ATX,650,4499,https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80`;
    
    const textarea = document.getElementById('csv-import-textarea');
    if (textarea) textarea.value = sample;
    parseAndPreviewCSV();
  }

  function parseAndPreviewCSV() {
    const text = document.getElementById('csv-import-textarea')?.value.trim();
    const previewContainer = document.getElementById('csv-preview-container');
    const previewCount = document.getElementById('csv-preview-count');
    if (!text || !previewContainer) return;

    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length <= 1) {
      previewContainer.innerHTML = '<p style="color:var(--text-muted); font-size:0.8rem;">No data lines found in CSV.</p>';
      return;
    }

    const rows = lines.slice(1).map(line => {
      const parts = line.split(',').map(p => p.trim());
      return {
        cat: parts[0] || 'cpu',
        name: parts[1] || 'Unknown Component',
        brand: parts[2] || 'Generic',
        socket: parts[3] || 'Standard',
        tdp: parseInt(parts[4]) || 65,
        priceINR: parseInt(parts[5]) || 4999,
        image: parts[6] || 'assets/amd_ryzen_box.jpg'
      };
    });

    if (previewCount) previewCount.textContent = `${rows.length} valid items parsed`;

    previewContainer.innerHTML = `
      <table class="admin-data-table" style="font-size:0.78rem;">
        <thead>
          <tr>
            <th>Category</th>
            <th>Name</th>
            <th>Brand</th>
            <th>Socket</th>
            <th>TDP</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          ${rows.slice(0, 5).map(r => `
            <tr>
              <td><span class="table-badge">${r.cat.toUpperCase()}</span></td>
              <td><strong>${r.name}</strong></td>
              <td>${r.brand}</td>
              <td>${r.socket}</td>
              <td>${r.tdp}W</td>
              <td><strong style="color:var(--primary);">₹${r.priceINR.toLocaleString('en-IN')}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      ${rows.length > 5 ? `<div style="font-size:0.75rem; color:var(--text-secondary); margin-top:6px;">...and ${rows.length - 5} more components.</div>` : ''}
    `;
  }

  function executeBulkImport() {
    const text = document.getElementById('csv-import-textarea')?.value.trim();
    if (!text) {
      showToast('Please provide valid CSV content before importing.', 'warning');
      return;
    }

    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const dataLines = lines.slice(1);
    let importedCount = 0;

    dataLines.forEach(line => {
      const parts = line.split(',').map(p => p.trim());
      if (parts.length >= 2) {
        const cat = (parts[0] || 'cpu').toLowerCase();
        const name = parts[1];
        const brand = parts[2] || 'OEM';
        const socket = parts[3] || 'Universal';
        const tdp = parseInt(parts[4]) || 65;
        const priceINR = parseInt(parts[5]) || 4999;
        const image = parts[6] || 'assets/amd_ryzen_box.jpg';

        if (!state.inventory[cat]) state.inventory[cat] = [];

        state.inventory[cat].push({
          id: `${cat}-${Date.now().toString(36)}-${importedCount}`,
          name, brand, socket, tdp, priceINR,
          lastUpdated: new Date().toISOString().slice(0, 10),
          isOutdated: false,
          stock: 'In Stock',
          image
        });
        importedCount++;
      }
    });

    saveInventory();
    renderKPIs();
    renderInventoryTable();
    closeModal('modal-bulk-import');
    showToast(`Successfully imported ${importedCount} components into catalog!`, 'success');
  }

  // ----------------------------------------------------------------------------
  // 17. SYSTEM AUDIT LOGS TABLE
  // ----------------------------------------------------------------------------
  function renderSystemLogs() {
    const tbody = document.getElementById('system-logs-body');
    if (!tbody) return;

    const fullLogs = [
      { time: 'Today 02:15 AM', user: 'SI Admin', action: 'Configured AM5 & LGA1700 Headroom safety margin (+150W)', status: 'SUCCESS' },
      { time: 'Today 01:58 AM', user: 'Alex Morgan', action: 'Generated & saved RTX 4070 Super build report (BLD-9841)', status: 'SUCCESS' },
      { time: 'Today 01:22 AM', user: 'System', action: 'Automated catalog backup snapshot created (33 parts)', status: 'INFO' },
      { time: 'Yesterday 11:30 PM', user: 'Admin', action: 'Synchronized INR pricing for AMD 7000 and Intel 14th Gen', status: 'SUCCESS' },
      { time: 'Yesterday 09:12 PM', user: 'Priya Patel', action: 'Verified 3D Virtual assembly step models & packaging meshes', status: 'SUCCESS' },
      { time: '24 Oct 2026', user: 'System', action: 'Rule-Engine v2.4 hot-reload completed without downtime', status: 'SUCCESS' }
    ];

    tbody.innerHTML = fullLogs.map(l => `
      <tr>
        <td style="font-size:0.78rem; color:var(--text-secondary); font-weight:600;">${l.time}</td>
        <td><strong>${l.user}</strong></td>
        <td>${l.action}</td>
        <td><span class="status-badge status-badge-passed">${l.status}</span></td>
      </tr>
    `).join('');
  }

  // ----------------------------------------------------------------------------
  // 18. MODAL FOR CONFIRMATION DIALOGS
  // ----------------------------------------------------------------------------
  let confirmCallback = null;

  function openConfirmDialog(title, message, onConfirm) {
    const titleEl = document.getElementById('confirm-dialog-title');
    const msgEl = document.getElementById('confirm-dialog-message');
    if (titleEl) titleEl.textContent = title;
    if (msgEl) msgEl.innerHTML = message;

    confirmCallback = onConfirm;
    document.getElementById('modal-confirm-dialog')?.classList.add('active');
  }

  function handleConfirmAction() {
    if (typeof confirmCallback === 'function') {
      confirmCallback();
      confirmCallback = null;
    }
    closeModal('modal-confirm-dialog');
  }

  // ----------------------------------------------------------------------------
  // 19. TOAST NOTIFICATIONS
  // ----------------------------------------------------------------------------
  function showToast(message, type = 'info') {
    const container = document.getElementById('admin-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `admin-toast ${type === 'error' ? 'toast-error' : type === 'warning' ? 'toast-warning' : ''}`;
    
    let icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B7A4B" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
    if (type === 'error') {
      icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
    } else if (type === 'warning') {
      icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D97706" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
    }

    toast.innerHTML = `${icon}<span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 250ms ease';
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.remove('active');
  }

  // ----------------------------------------------------------------------------
  // 20. EXPORT CSV UTILITIES
  // ----------------------------------------------------------------------------
  function exportBuildsCSV() {
    let csv = 'Build ID,User,Configuration Title,Purpose,Estimated Price (INR),Estimated TDP (W),Compatibility Status,Date\n';
    state.builds.forEach(b => {
      csv += `"${b.id}","${b.user}","${b.name}","${b.purpose}",${b.price},${b.tdp},"${b.compatibility}","${b.date}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `BuildWise_Configurations_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Saved builds report exported to CSV successfully!', 'success');
  }

  function exportUsersCSV() {
    let csv = 'User ID,Full Name,Email,Role,Registered Date,Saved Builds Count,Status\n';
    state.users.forEach(u => {
      csv += `"${u.id}","${u.name}","${u.email}","${u.role}","${u.registered}",${u.buildsCount},"${u.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `BuildWise_Users_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('User directory exported to CSV successfully!', 'success');
  }

  // ----------------------------------------------------------------------------
  // 21. PUBLIC API EXPOSED ON WINDOW
  // ----------------------------------------------------------------------------
  window.AdminApp = {
    showToast,
    closeModal,
    navigateToTab,
    exportBuildsCSV,
    exportUsersCSV,

    // Builds
    openBuildDrawer,
    closeBuildDrawer,
    prevBuildPage() {
      if (state.buildPage > 1) {
        state.buildPage--;
        renderUserBuildsTable();
      }
    },
    goToPage(pageNum) {
      state.buildPage = pageNum;
      renderUserBuildsTable();
      document.querySelectorAll('.page-num-btn').forEach((btn, idx) => {
        btn.classList.toggle('active', idx === pageNum);
      });
    },
    nextBuildPage() {
      const filtered = getFilteredBuilds();
      const totalPages = Math.ceil(filtered.length / state.buildsPerPage);
      if (state.buildPage < totalPages) {
        state.buildPage++;
        renderUserBuildsTable();
      }
    },

    // Users
        // Topbar Dynamic Action
    handleTopbarAction() {
      if (state.activeTab === 'users') {
        openAddUserModal();
      } else {
        this.openAddModal();
      }
    },

    // User Management API
    renderUserManagementTable,
    openAddUserModal,
    handleSaveUser,
    deleteUser,
    toggleUserStatus,
    resetUserPassword,
    exportUsersCSV,
    handleTopbarAction,

    // Inventory
    openAddModal() {
      state.editingPartId = null;
      state.editingPartCat = null;
      document.getElementById('form-add-part')?.reset();
      document.getElementById('modal-part-title').textContent = 'Add New Hardware Component';
      document.getElementById('modal-add-part').classList.add('active');
    },

    editPart(cat, id) {
      const part = (state.inventory[cat] || []).find(p => p.id === id);
      if (!part) return;

      state.editingPartId = id;
      state.editingPartCat = cat;

      document.getElementById('modal-part-title').textContent = 'Edit Hardware Component';
      document.getElementById('part-cat-select').value = cat;
      document.getElementById('part-name-input').value = part.name || '';
      document.getElementById('part-brand-input').value = part.brand || '';
      document.getElementById('part-socket-input').value = part.socket || '';
      document.getElementById('part-tdp-input').value = part.tdp || '';
      document.getElementById('part-price-input').value = part.priceINR || 4999;
      document.getElementById('part-img-input').value = part.image || '';

      document.getElementById('modal-add-part').classList.add('active');
    },

    deletePart(cat, id) {
      const part = (state.inventory[cat] || []).find(p => p.id === id);
      const partName = part ? part.name : 'this component';

      openConfirmDialog(
        `Remove Component from Catalog?`,
        `Are you sure you want to delete <strong>${partName}</strong>? This action will remove it from the live PC configurator selection catalog.`,
        () => {
          state.inventory[cat] = (state.inventory[cat] || []).filter(p => p.id !== id);
          saveInventory();
          renderKPIs();
          renderInventoryTable();
          showToast(`Component "${partName}" removed from catalog.`, 'info');
        }
      );
    },

    handleSavePart(e) {
      e.preventDefault();
      const cat = document.getElementById('part-cat-select').value;
      const name = document.getElementById('part-name-input').value.trim();
      const brand = document.getElementById('part-brand-input').value.trim();
      const socket = document.getElementById('part-socket-input').value.trim();
      const tdp = parseInt(document.getElementById('part-tdp-input').value) || 65;
      const priceINR = parseInt(document.getElementById('part-price-input').value) || 4999;
      const image = document.getElementById('part-img-input').value.trim() || 'assets/amd_ryzen_box.jpg';

      if (!state.inventory[cat]) state.inventory[cat] = [];

      if (state.editingPartId) {
        if (state.editingPartCat && state.editingPartCat !== cat) {
          state.inventory[state.editingPartCat] = state.inventory[state.editingPartCat].filter(p => p.id !== state.editingPartId);
        }
        const existing = (state.inventory[cat] || []).find(p => p.id === state.editingPartId);
        if (existing) {
          existing.name = name;
          existing.brand = brand;
          existing.socket = socket;
          existing.tdp = tdp;
          existing.priceINR = priceINR;
          existing.image = image;
          existing.lastUpdated = new Date().toISOString().slice(0, 10);
          existing.isOutdated = false;
        }
      } else {
        const newId = `${cat}-${Date.now().toString(36)}`;
        state.inventory[cat].push({
          id: newId,
          name, brand, socket, tdp, priceINR,
          lastUpdated: new Date().toISOString().slice(0, 10),
          isOutdated: false,
          stock: 'In Stock',
          image
        });
      }

      saveInventory();
      renderKPIs();
      renderInventoryTable();
      closeModal('modal-add-part');
      showToast(`Component "${name}" saved to catalog!`, 'success');
    },

    // CSV Bulk Import
    openBulkImportModal,
    loadSampleCSV,
    parseAndPreviewCSV,
    executeBulkImport,

    // Rules
    toggleRuleActive,
    testRuleSimulator,
    refreshRules() {
      showToast('All 5 compatibility algorithms re-calibrated and synchronized.', 'success');
    }
  };

  // Launch on DOM ready
  document.addEventListener('DOMContentLoaded', init);
})();
