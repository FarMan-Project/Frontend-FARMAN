export type PageKey =
  | 'dashboard'
  | 'organisation'
  | 'lots'
  | 'journal'
  | 'stocks'
  | 'ventes'
  | 'sante'
  | 'pertes';

export type Role = 'Propriétaire' | 'Superviseur';

export type ProductionLine = {
  id: string;
  name: string;
  vocation: string;
  color: string;
  enclosures: number;
  population: number;
  capacity: number;
  health: string;
};

export type Flock = {
  id: string;
  code: string;
  name: string;
  vocation: string;
  line: string;
  enclosure: string;
  age: number;
  population: number;
  status: 'En production' | 'Démarrage' | 'En sortie' | 'Planifié';
  layingRate: number;
  trend: string;
};

export const productionLines: ProductionLine[] = [
  { id: 'ponte', name: 'Ponte Bâtiment 1', vocation: 'Œufs de consommation', color: '#c87941', enclosures: 4, population: 4820, capacity: 5600, health: 'Stable' },
  { id: 'chair', name: 'Chair — Croissance', vocation: 'Poulets de chair', color: '#2f7770', enclosures: 3, population: 3180, capacity: 3600, health: 'À surveiller' },
  { id: 'poussins-ponte', name: 'Poussins pondeuses', vocation: 'Poussins de pondeuses', color: '#d9a441', enclosures: 2, population: 1420, capacity: 1800, health: 'Stable' },
  { id: 'poussins-chair', name: 'Poussins chair', vocation: 'Poussins de chair', color: '#557a9b', enclosures: 2, population: 960, capacity: 1200, health: 'Stable' },
];

export const flocks: Flock[] = [
  { id: '1', code: 'PON-B1-2026-014', name: 'Pondeuses Lohmann', vocation: 'Œufs de consommation', line: 'Ponte Bâtiment 1', enclosure: 'B1 — Enclos 03', age: 186, population: 2420, status: 'En production', layingRate: 91.4, trend: '+2.4%' },
  { id: '2', code: 'PON-B1-2026-011', name: 'Pondeuses ISA Brown', vocation: 'Œufs de consommation', line: 'Ponte Bâtiment 1', enclosure: 'B1 — Enclos 01', age: 248, population: 2400, status: 'En production', layingRate: 87.8, trend: '-1.2%' },
  { id: '3', code: 'CHA-C2-2026-022', name: 'Chair Ross 308', vocation: 'Poulets de chair', line: 'Chair — Croissance', enclosure: 'C2 — Enclos 02', age: 34, population: 1680, status: 'Démarrage', layingRate: 0, trend: '+4.8%' },
  { id: '4', code: 'CHA-C2-2026-019', name: 'Chair Cobb 500', vocation: 'Poulets de chair', line: 'Chair — Croissance', enclosure: 'C2 — Enclos 01', age: 42, population: 1500, status: 'En sortie', layingRate: 0, trend: '+1.1%' },
  { id: '5', code: 'POU-P1-2026-006', name: 'Poussins pondeuses — lot 06', vocation: 'Poussins de pondeuses', line: 'Poussins pondeuses', enclosure: 'P1 — Poussinière', age: 21, population: 1420, status: 'Démarrage', layingRate: 0, trend: '+6.2%' },
  { id: '6', code: 'POU-C1-2026-003', name: 'Poussins chair — lot 03', vocation: 'Poussins de chair', line: 'Poussins chair', enclosure: 'C1 — Poussinière', age: 9, population: 960, status: 'Démarrage', layingRate: 0, trend: '+3.5%' },
];

export const dailyProduction = [
  { label: 'Lun', eggs: 3920, feed: 640 },
  { label: 'Mar', eggs: 4080, feed: 652 },
  { label: 'Mer', eggs: 4210, feed: 648 },
  { label: 'Jeu', eggs: 4150, feed: 660 },
  { label: 'Ven', eggs: 4320, feed: 671 },
  { label: 'Sam', eggs: 4260, feed: 665 },
  { label: 'Dim', eggs: 4380, feed: 678 },
];

export const alerts = [
  { id: 'a1', tone: 'critical' as const, title: 'Saisie manquante', description: 'C2 — Enclos 02 n’a pas été renseigné depuis 26 heures.', meta: 'Il y a 2 h', target: 'Enclos C2-02' },
  { id: 'a2', tone: 'warning' as const, title: 'Stock bas', description: 'Aliment croissance : 1,2 tonne restante, seuil à 1,5 tonne.', meta: 'Il y a 5 h', target: 'Stock d’entrée' },
  { id: 'a3', tone: 'info' as const, title: 'Vaccination à venir', description: 'Rappel Newcastle prévu pour le lot POU-P1-2026-006 à J21.', meta: 'Demain', target: 'Poussins pondeuses' },
];

export const stockItems = [
  { name: 'Aliment ponte', category: 'Aliment', quantity: '4,8 t', level: 78, cmmp: '385 XAF/kg', supplier: 'Provenderie du Centre', status: 'Disponible' },
  { name: 'Aliment croissance', category: 'Aliment', quantity: '1,2 t', level: 32, cmmp: '342 XAF/kg', supplier: 'Provenderie du Centre', status: 'Stock bas' },
  { name: 'Vaccin Newcastle', category: 'Vétérinaire', quantity: '18 flacons', level: 64, cmmp: '8 500 XAF', supplier: 'Vet Cameroun', status: 'Disponible' },
  { name: 'Litière copeaux', category: 'Litière', quantity: '620 kg', level: 51, cmmp: '110 XAF/kg', supplier: 'Bois & Élevage', status: 'Disponible' },
];

export const sales = [
  { client: 'ETS Mfoundi Distribution', product: 'Œufs — plateaux 30', quantity: '120 plateaux', amount: '1 080 000 XAF', date: 'Aujourd’hui', status: 'Payée' },
  { client: 'Restaurant Le Safoutier', product: 'Poulets de chair', quantity: '84 sujets', amount: '672 000 XAF', date: 'Hier', status: 'À encaisser' },
  { client: 'Élevage Nkolbisson', product: 'Poussins de chair', quantity: '480 sujets', amount: '1 152 000 XAF', date: '05 déc. 2026', status: 'Payée' },
];

export const incidents = [
  { type: 'Sanitaire', title: 'Baisse de consommation détectée', place: 'C2 — Enclos 02', severity: 'Élevée', date: '07 déc. 2026', status: 'À traiter' },
  { type: 'Opérationnel', title: 'Livraison aliment croissance décalée', place: 'Magasin principal', severity: 'Moyenne', date: '06 déc. 2026', status: 'En suivi' },
  { type: 'Naturel', title: 'Forte chaleur — après-midi', place: 'Ponte Bâtiment 1', severity: 'Faible', date: '04 déc. 2026', status: 'Résolu' },
];

export const formatNumber = (value: number) => new Intl.NumberFormat('fr-FR').format(value);
export const formatCurrency = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} XAF`;
