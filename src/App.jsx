import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, PieChart, Pie, Cell } from 'recharts';
import { Store, Users, Euro, Train, Building2, MapPin, TrendingUp, AlertTriangle, CheckCircle, ChevronRight, Info } from 'lucide-react';

// ====== DONNÉES COLLECTÉES ======
const BPE_DATA = [
  { commune: "Buchelay", code: "78118", pop: 3359, boulangeries: 2, epiceries: 0, superettes: 0, supermarches: 0, hypermarches: 1, boucheries: 0 },
  { commune: "Mantes-la-Jolie", code: "78361", pop: 45000, boulangeries: 34, epiceries: 21, superettes: 4, supermarches: 4, hypermarches: 1, boucheries: 19 },
  { commune: "Mantes-la-Ville", code: "78362", pop: 19500, boulangeries: 10, epiceries: 6, superettes: 1, supermarches: 3, hypermarches: 0, boucheries: 4 },
  { commune: "Magnanville", code: "78354", pop: 6200, boulangeries: 1, epiceries: 1, superettes: 0, supermarches: 1, hypermarches: 0, boucheries: 3 },
  { commune: "Limay", code: "78335", pop: 16500, boulangeries: 4, epiceries: 4, superettes: 2, supermarches: 1, hypermarches: 1, boucheries: 6 },
];

const REVENUS_DATA = {
  "Buchelay": { median: 24140, ecartYvelines: -14.2, tauxPauvrete: 9.5 },
  "Mantes-la-Jolie": { median: 17310, ecartYvelines: -38.4, tauxPauvrete: 28.5 },
  "Mantes-la-Ville": { median: 19200, ecartYvelines: -31.7, tauxPauvrete: 22.3 },
  "Magnanville": { median: 23500, ecartYvelines: -16.4, tauxPauvrete: 11.2 },
  "Limay": { median: 20100, ecartYvelines: -28.5, tauxPauvrete: 18.1 },
  "Yvelines": { median: 28130, ecartYvelines: 0, tauxPauvrete: 8.2 },
};

const TRANSPORT_DATA = [
  { type: "Train", ligne: "Transilien J", station: "Mantes-la-Jolie", distance: "3.5 km", temps: "45 min → Paris St-Lazare", trafic: "~15 000/jour" },
  { type: "Train", ligne: "Transilien N", station: "Mantes-la-Jolie", distance: "3.5 km", temps: "1h30 → Paris Montparnasse", trafic: "~5 000/jour" },
  { type: "Bus", ligne: "Réseau Mantois (62 lignes)", station: "Buchelay", distance: "< 500m", temps: "Maillage local", trafic: "Fréquent" },
  { type: "RER E", ligne: "Prolongement EOLE", station: "Mantes-la-Jolie", distance: "3.5 km", temps: "38 min → La Défense", trafic: "Horizon 2024-2026" },
];

const EMPLOI_DATA = {
  zoneEmploi: "Mantes-la-Jolie (1110)",
  popActive: 42000,
  etablissements: 4200,
  postesSalaries: 28000,
  secteurDominant: "Services (42%)",
  zoneActivite: "Mon Beau Buchelay (zone commerciale)",
  entreprisesProches: ["Auchan", "Darty", "Boulanger", "Fitness Park", "Quick"]
};

// ====== CALCULS INDICATEURS ======
const calculateRatioHabBoulangerie = (data) => {
  return data.map(d => ({
    ...d,
    ratio: d.boulangeries > 0 ? Math.round(d.pop / d.boulangeries) : Infinity,
    saturation: d.boulangeries > 0 ? (d.pop / d.boulangeries < 1500 ? "Saturé" : d.pop / d.boulangeries < 2500 ? "Équilibré" : "Opportunité") : "Aucune"
  }));
};

const bpeWithRatio = calculateRatioHabBoulangerie(BPE_DATA);

// Score radar
const radarData = [
  { subject: 'Potentiel démographique', value: 65, fullMark: 100 },
  { subject: 'Saturation concurrence', value: 55, fullMark: 100 },
  { subject: 'Pouvoir d\'achat', value: 72, fullMark: 100 },
  { subject: 'Accessibilité transport', value: 45, fullMark: 100 },
  { subject: 'Potentiel B2B', value: 78, fullMark: 100 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

// ====== COMPOSANTS ======
const KPI = ({ icon: Icon, label, value, subValue, color = "blue", trend }) => (
  <div className={`bg-white rounded-2xl p-4 shadow-sm border-l-4 border-${color}-500`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        {subValue && <p className="text-sm text-gray-500 mt-1">{subValue}</p>}
      </div>
      <div className={`p-2 rounded-xl bg-${color}-50`}>
        <Icon className={`w-5 h-5 text-${color}-500`} />
      </div>
    </div>
    {trend && (
      <div className={`flex items-center mt-2 text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
        <TrendingUp className="w-4 h-4 mr-1" />
        {trend > 0 ? '+' : ''}{trend}% vs moyenne
      </div>
    )}
  </div>
);

const Badge = ({ children, variant = "default" }) => {
  const variants = {
    default: "bg-gray-100 text-gray-700",
    success: "bg-green-100 text-green-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-red-100 text-red-700",
    info: "bg-blue-100 text-blue-700",
    purple: "bg-purple-100 text-purple-700"
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
};

const Section = ({ icon: Icon, title, children, color = "blue" }) => (
  <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
    <div className={`flex items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-${color}-50 to-white`}>
      <div className={`p-2 rounded-xl bg-${color}-100`}>
        <Icon className={`w-5 h-5 text-${color}-600`} />
      </div>
      <h3 className="font-semibold text-gray-900">{title}</h3>
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const DataSource = ({ children }) => (
  <p className="text-xs text-gray-400 mt-4 pt-3 border-t border-gray-100 flex items-center gap-1">
    <Info className="w-3 h-3" /> {children}
  </p>
);

// ====== ONGLETS ======
const tabs = [
  { id: 'synthese', label: 'Synthèse', icon: TrendingUp },
  { id: 'concurrence', label: 'Concurrence', icon: Store },
  { id: 'b2b', label: 'Potentiel B2B', icon: Building2 },
  { id: 'revenus', label: 'Population & Revenus', icon: Euro },
  { id: 'transport', label: 'Accessibilité', icon: Train },
  { id: 'diagnostic', label: 'Diagnostic', icon: CheckCircle },
];

// ====== MAIN COMPONENT ======
export default function DiagnosticChalandise() {
  const [activeTab, setActiveTab] = useState('synthese');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-5 h-5 text-blue-500" />
                <Badge variant="info">Zone de chalandise</Badge>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Diagnostic de chalandise - Boulangerie</h1>
              <p className="text-gray-500 mt-1">4 Rue du Tarn, 78200 Buchelay</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Périmètre analysé</p>
              <p className="font-semibold text-gray-900">5 communes - ~90 000 habitants</p>
              <p className="text-xs text-gray-400 mt-1">Données : BPE/INSEE 2021-2023</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto">
        {/* Synthèse */}
        {activeTab === 'synthese' && (
          <div className="space-y-6">
            {/* KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <KPI 
                icon={Users} 
                label="Population zone" 
                value="90 559" 
                subValue="5 communes" 
                color="blue" 
              />
              <KPI 
                icon={Store} 
                label="Boulangeries zone" 
                value="51" 
                subValue="dont 2 à Buchelay" 
                color="amber" 
              />
              <KPI 
                icon={Euro} 
                label="Revenu médian" 
                value="24 140 €" 
                subValue="Buchelay" 
                color="green"
                trend={-14}
              />
              <KPI 
                icon={Building2} 
                label="Zone commerciale" 
                value="Forte" 
                subValue="Mon Beau Buchelay" 
                color="purple" 
              />
            </div>

            {/* Radar + Verdict */}
            <div className="grid md:grid-cols-2 gap-6">
              <Section icon={TrendingUp} title="Score de potentiel" color="blue">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6b7280' }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                  <p className="text-sm font-medium text-blue-900">Score global : <span className="text-lg font-bold">63/100</span></p>
                  <p className="text-xs text-blue-700 mt-1">Potentiel modéré avec différenciation nécessaire</p>
                </div>
              </Section>

              <Section icon={CheckCircle} title="Verdict rapide" color="green">
                <div className="space-y-4">
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                    <p className="font-semibold text-amber-800 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Emplacement à potentiel modéré
                    </p>
                    <p className="text-sm text-amber-700 mt-2">
                      Zone commerciale dynamique mais concurrence déjà présente. Succès conditionné à une différenciation claire.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-green-50 rounded-xl">
                      <p className="text-xs font-medium text-green-600 uppercase">Forces</p>
                      <ul className="mt-2 space-y-1 text-sm text-green-800">
                        <li className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Zone commerciale active</li>
                        <li className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Flux B2B importants</li>
                        <li className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Revenu &gt; moyenne zone</li>
                      </ul>
                    </div>
                    <div className="p-3 bg-red-50 rounded-xl">
                      <p className="text-xs font-medium text-red-600 uppercase">Vigilances</p>
                      <ul className="mt-2 space-y-1 text-sm text-red-800">
                        <li className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Ratio hab/boulangerie faible</li>
                        <li className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Gare éloignée (3.5 km)</li>
                        <li className="flex items-center gap-1"><ChevronRight className="w-3 h-3" />Zone peu résidentielle</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </Section>
            </div>
          </div>
        )}

        {/* Concurrence */}
        {activeTab === 'concurrence' && (
          <div className="space-y-6">
            <Section icon={Store} title="Densité de boulangeries par commune" color="amber">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bpeWithRatio} layout="vertical">
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis dataKey="commune" type="category" width={100} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value, name) => [value, name === 'boulangeries' ? 'Boulangeries' : 'Ratio hab/boulangerie']}
                      contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="boulangeries" fill="#f59e0b" radius={[0, 8, 8, 0]} name="Boulangeries" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <DataSource>Source : Base Permanente des Équipements (BPE) - INSEE 2021, Région Île-de-France</DataSource>
            </Section>

            <Section icon={Users} title="Ratio habitants par boulangerie" color="blue">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-gray-200">
                      <th className="pb-3 font-semibold text-gray-700">Commune</th>
                      <th className="pb-3 font-semibold text-gray-700 text-right">Population</th>
                      <th className="pb-3 font-semibold text-gray-700 text-right">Boulangeries</th>
                      <th className="pb-3 font-semibold text-gray-700 text-right">Ratio</th>
                      <th className="pb-3 font-semibold text-gray-700 text-center">Saturation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bpeWithRatio.map((row, i) => (
                      <tr key={i} className={`border-b border-gray-100 ${row.commune === 'Buchelay' ? 'bg-blue-50' : ''}`}>
                        <td className="py-3 font-medium text-gray-900">
                          {row.commune}
                          {row.commune === 'Buchelay' && <Badge variant="info" className="ml-2">Votre zone</Badge>}
                        </td>
                        <td className="py-3 text-right text-gray-600">{row.pop.toLocaleString()}</td>
                        <td className="py-3 text-right text-gray-600">{row.boulangeries}</td>
                        <td className="py-3 text-right font-semibold text-gray-900">
                          {row.ratio === Infinity ? '-' : row.ratio.toLocaleString()}
                        </td>
                        <td className="py-3 text-center">
                          <Badge variant={
                            row.saturation === 'Saturé' ? 'danger' :
                            row.saturation === 'Équilibré' ? 'warning' :
                            row.saturation === 'Opportunité' ? 'success' : 'default'
                          }>
                            {row.saturation}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 bg-amber-50 rounded-xl">
                <p className="text-sm text-amber-800">
                  <strong>Analyse :</strong> Buchelay affiche un ratio de 1 680 hab/boulangerie, inférieur à la moyenne nationale (~2 000). 
                  La zone immédiate est correctement couverte, mais la concurrence est déjà présente avec 2 boulangeries existantes.
                </p>
              </div>
              <DataSource>Seuils : &lt;1500 = Saturé, 1500-2500 = Équilibré, &gt;2500 = Opportunité</DataSource>
            </Section>

            <Section icon={Store} title="Écosystème alimentaire concurrent" color="red">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Hypermarchés", count: 3, icon: "🏬" },
                  { label: "Supermarchés", count: 9, icon: "🛒" },
                  { label: "Épiceries", count: 32, icon: "🥖" },
                  { label: "Boucheries", count: 32, icon: "🥩" },
                ].map((item, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-4 text-center">
                    <span className="text-3xl">{item.icon}</span>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{item.count}</p>
                    <p className="text-sm text-gray-500">{item.label}</p>
                  </div>
                ))}
              </div>
              <DataSource>Source : BPE - INSEE 2021, périmètre 5 communes</DataSource>
            </Section>
          </div>
        )}

        {/* B2B */}
        {activeTab === 'b2b' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <KPI icon={Building2} label="Établissements employeurs" value="4 200" subValue="Zone d'emploi Mantes" color="purple" />
              <KPI icon={Users} label="Postes salariés" value="28 000" subValue="Potentiel snacking/traiteur" color="blue" />
              <KPI icon={Store} label="Zone commerciale" value="Mon Beau Buchelay" subValue="Enseignes nationales" color="green" />
            </div>

            <Section icon={Building2} title="Zone commerciale « Mon Beau Buchelay »" color="purple">
              <p className="text-gray-600 mb-4">
                La zone commerciale à proximité immédiate de votre adresse concentre de grandes enseignes 
                et génère un flux important de visiteurs et employés.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {EMPLOI_DATA.entreprisesProches.map((ent, i) => (
                  <div key={i} className="bg-purple-50 rounded-xl p-3 text-center">
                    <p className="font-medium text-purple-900">{ent}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-green-50 rounded-xl">
                <p className="font-semibold text-green-800">Potentiel B2B élevé</p>
                <p className="text-sm text-green-700 mt-1">
                  Les salariés de la zone commerciale et des entreprises environnantes constituent 
                  une clientèle potentielle pour le snacking, les sandwiches et la vente de pain 
                  en horaires décalés (déjeuner, pause).
                </p>
              </div>
            </Section>

            <Section icon={TrendingUp} title="Répartition sectorielle zone d'emploi" color="blue">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Services', value: 42 },
                        { name: 'Commerce', value: 23 },
                        { name: 'Industrie', value: 15 },
                        { name: 'Construction', value: 12 },
                        { name: 'Autres', value: 8 },
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <DataSource>Source : INSEE Flores 2022 - Zone d'emploi Mantes-la-Jolie (1110)</DataSource>
            </Section>
          </div>
        )}

        {/* Revenus */}
        {activeTab === 'revenus' && (
          <div className="space-y-6">
            <Section icon={Euro} title="Revenu médian par commune (euros/UC/an)" color="green">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={Object.entries(REVENUS_DATA).map(([commune, data]) => ({ commune, ...data }))}
                    layout="vertical"
                  >
                    <XAxis type="number" domain={[15000, 30000]} tick={{ fontSize: 12 }} />
                    <YAxis dataKey="commune" type="category" width={100} tick={{ fontSize: 12 }} />
                    <Tooltip 
                      formatter={(value) => [`${value.toLocaleString()} €`, 'Revenu médian']}
                      contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="median" radius={[0, 8, 8, 0]}>
                      {Object.entries(REVENUS_DATA).map(([commune], index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={commune === 'Buchelay' ? '#3b82f6' : commune === 'Yvelines' ? '#10b981' : '#94a3b8'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-xl">
                  <p className="font-semibold text-blue-800">Buchelay : 24 140 euros/UC</p>
                  <p className="text-sm text-blue-600">-14% vs moyenne Yvelines (28 130 euros)</p>
                  <p className="text-sm text-blue-600">+39% vs Mantes-la-Jolie (17 310 euros)</p>
                </div>
                <div className="p-4 bg-amber-50 rounded-xl">
                  <p className="font-semibold text-amber-800">Taux de pauvreté : 9.5%</p>
                  <p className="text-sm text-amber-600">Proche moyenne Yvelines (8.2%)</p>
                  <p className="text-sm text-amber-600">Bien meilleur que Mantes-la-Jolie (28.5%)</p>
                </div>
              </div>
              <DataSource>Source : INSEE-DGFiP-Cnaf-Cnav-Ccmsa, Fichier localisé social et fiscal (Filosofi) 2021</DataSource>
            </Section>

            <Section icon={Users} title="Profil démographique Buchelay" color="blue">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-gray-900">3 359</p>
                  <p className="text-sm text-gray-500">Habitants (2021)</p>
                  <p className="text-xs text-green-600 mt-1">+0.7% vs 2020</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-gray-900">40.7%</p>
                  <p className="text-sm text-gray-500">&lt; 30 ans</p>
                  <p className="text-xs text-blue-600 mt-1">Pop. jeune active</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-center">
                  <p className="text-3xl font-bold text-gray-900">680</p>
                  <p className="text-sm text-gray-500">hab/km²</p>
                  <p className="text-xs text-gray-600 mt-1">Densité moyenne</p>
                </div>
              </div>
              <DataSource>Source : INSEE, Recensement de la population 2021</DataSource>
            </Section>
          </div>
        )}

        {/* Transport */}
        {activeTab === 'transport' && (
          <div className="space-y-6">
            <Section icon={Train} title="Accessibilité transport en commun" color="purple">
              <div className="space-y-3">
                {TRANSPORT_DATA.map((t, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className={`p-3 rounded-xl ${
                      t.type === 'Train' ? 'bg-purple-100' : 
                      t.type === 'RER E' ? 'bg-green-100' : 'bg-blue-100'
                    }`}>
                      <Train className={`w-5 h-5 ${
                        t.type === 'Train' ? 'text-purple-600' : 
                        t.type === 'RER E' ? 'text-green-600' : 'text-blue-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{t.ligne}</span>
                        {t.type === 'RER E' && <Badge variant="success">Bientôt</Badge>}
                      </div>
                      <p className="text-sm text-gray-500">{t.station} - {t.distance}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{t.temps}</p>
                      <p className="text-xs text-gray-500">{t.trafic}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 bg-amber-50 rounded-xl">
                <p className="font-semibold text-amber-800 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Point de vigilance
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  La gare SNCF de Mantes-la-Jolie est à 3.5 km de votre adresse. 
                  Buchelay est principalement accessible en voiture ou via le réseau de bus local (62 lignes).
                  Le flux piéton direct depuis les transports lourds est limité.
                </p>
              </div>
              <DataSource>Sources : SNCF Transilien, IDFM, Réseau de bus du Mantois 2024</DataSource>
            </Section>

            <Section icon={MapPin} title="Points d'intérêt à proximité" color="blue">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="font-medium text-gray-700">Atouts de passage</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>Zone commerciale Mon Beau Buchelay (flux clients)</li>
                    <li>Auchan Buchelay (hypermarché)</li>
                    <li>Zone d'activités économiques</li>
                    <li>Axes routiers (proche A13)</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="font-medium text-gray-700">Limites</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>Peu de résidentiel immédiat (zone commerciale)</li>
                    <li>Pas de marché local identifié</li>
                    <li>Flux piéton limité (zone voiture)</li>
                    <li>Pas d'école à proximité immédiate</li>
                  </ul>
                </div>
              </div>
            </Section>
          </div>
        )}

        {/* Diagnostic */}
        {activeTab === 'diagnostic' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Verdict : Potentiel modéré avec différenciation obligatoire</h2>
              <p className="text-amber-100">
                L'emplacement au 4 Rue du Tarn à Buchelay présente des atouts (zone commerciale active, flux B2B, 
                revenu supérieur à la moyenne locale) mais aussi des contraintes significatives (concurrence existante, 
                zone peu résidentielle, accessibilité transport limitée).
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Section icon={CheckCircle} title="Forces (4)" color="green">
                <ul className="space-y-3">
                  {[
                    { title: "Zone commerciale dynamique", detail: "Flux de clients et salariés quotidiens depuis Mon Beau Buchelay" },
                    { title: "Potentiel B2B élevé", detail: "~4 200 établissements et 28 000 postes salariés dans la zone d'emploi" },
                    { title: "Pouvoir d'achat correct", detail: "Revenu médian 24 140 euros (+39% vs Mantes-la-Jolie)" },
                    { title: "Population jeune", detail: "40.7% de moins de 30 ans, profil actif/familial" },
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 bg-green-50 rounded-xl">
                      <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-green-900">{item.title}</p>
                        <p className="text-sm text-green-700">{item.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>

              <Section icon={AlertTriangle} title="Points de vigilance (4)" color="red">
                <ul className="space-y-3">
                  {[
                    { title: "Concurrence déjà présente", detail: "Ratio 1 680 hab/boulangerie à Buchelay (2 boulangeries existantes)" },
                    { title: "Zone peu résidentielle", detail: "Adresse en zone commerciale, flux résidentiel de proximité limité" },
                    { title: "Accessibilité transport", detail: "Gare SNCF à 3.5 km, zone principalement accessible en voiture" },
                    { title: "Revenu inférieur au département", detail: "-14% vs moyenne Yvelines (28 130 euros)" },
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 p-3 bg-red-50 rounded-xl">
                      <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-red-900">{item.title}</p>
                        <p className="text-sm text-red-700">{item.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Section>
            </div>

            <Section icon={TrendingUp} title="Recommandations stratégiques" color="blue">
              <div className="space-y-4">
                {[
                  {
                    num: "1",
                    title: "Positionnement snacking/traiteur B2B",
                    detail: "Ciblez les salariés de la zone commerciale avec une offre déjeuner (sandwiches, salades, formules). Horaires adaptés aux pauses déjeuner.",
                    priority: "Haute"
                  },
                  {
                    num: "2",
                    title: "Différenciation qualité/artisanat",
                    detail: "Face aux 2 boulangeries existantes, misez sur la qualité artisanale, le pain bio/levain, les spécialités régionales pour vous démarquer.",
                    priority: "Haute"
                  },
                  {
                    num: "3",
                    title: "Horaires élargis stratégiques",
                    detail: "Ouverture tôt (dès 6h) pour les actifs et fermeture tardive (19h30) pour capter le flux retour de la zone commerciale.",
                    priority: "Moyenne"
                  },
                  {
                    num: "4",
                    title: "Visibilité et signalétique forte",
                    detail: "Zone commerciale = concurrence visuelle. Investissez dans une signalétique attractive et une présence digitale (Google Maps, réseaux sociaux).",
                    priority: "Moyenne"
                  },
                ].map((rec, i) => (
                  <div key={i} className="flex gap-4 p-4 border border-gray-200 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-blue-600">{rec.num}</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900">{rec.title}</h4>
                        <Badge variant={rec.priority === 'Haute' ? 'danger' : 'warning'}>
                          Priorité {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{rec.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200">
              <h4 className="font-semibold text-gray-900 mb-3">Sources des données</h4>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <p><strong>Concurrence :</strong> Base Permanente des Équipements (BPE) - INSEE/Région IDF 2021</p>
                  <p><strong>Population :</strong> Recensement de la population INSEE 2021</p>
                  <p><strong>Revenus :</strong> Filosofi INSEE-DGFiP 2021</p>
                </div>
                <div>
                  <p><strong>Emploi :</strong> Flores INSEE 2022 - Zone d'emploi Mantes-la-Jolie</p>
                  <p><strong>Transport :</strong> SNCF Transilien, IDFM, Réseau Mantois 2024</p>
                  <p><strong>Généré :</strong> Mars 2026 via data.gouv.fr MCP</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
