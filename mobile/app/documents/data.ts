export interface DocumentData {
  id: string;
  title: string;
  description: string;
  iconName: string;
  pdfUrl?: string;
  webUrl?: string;
  category: string;
}

export const documents: DocumentData[] = [
  {
    id: 'cct',
    title: 'Contrato Colectivo de Trabajo',
    description: 'Último CCT firmado entre el SUNTUAP y la administración. Vigente desde 1992.',
    iconName: 'FileText',
    pdfUrl: 'https://www.suntuapweb.com/wp-content/uploads/2022/07/Contrato-Colectivo-del-SUNTUAP_v2007_Junio2022.pdf',
    category: 'Contratos',
  },
  {
    id: 'estatutos',
    title: 'Estatutos SUNTUAP',
    description: 'Reformados por el Congreso General Extraordinario del 17 de abril de 2021, aprobados en Asamblea General el 24 de abril de 2021.',
    iconName: 'BookOpen',
    pdfUrl: 'https://www.suntuapweb.com/wp-content/uploads/2022/08/Estatutos-Sindicales-2021.pdf',
    category: 'Estatutos',
  },
  {
    id: 'lft',
    title: 'Ley Federal del Trabajo',
    description: 'La máxima ley de derecho laboral en México, nacida para regular las leyes en el ámbito laboral entre patrones y colaboradores.',
    iconName: 'Scale',
    pdfUrl: 'https://www.suntuapweb.com/wp-content/uploads/2022/08/LFT.pdf',
    category: 'Legislación',
  },
  {
    id: 'comparacion-sitbuap',
    title: 'CCT vs SITBUAP',
    description: 'Análisis comparativo entre el Contrato Colectivo de SUNTUAP y SITBUAP.',
    iconName: 'FileText',
    pdfUrl: 'https://www.suntuapweb.com/wp-content/uploads/2022/11/2022-11-11-Folleto-CCT-Y-CORREGIDO-REDES.pdf',
    category: 'Análisis',
  },
  {
    id: 'comparacion-aspabuap',
    title: 'SUNTUAP vs ASPABUAP',
    description: 'Análisis comparativo entre SUNTUAP y ASPABUAP.',
    iconName: 'FileText',
    pdfUrl: 'https://www.suntuapweb.com/wp-content/uploads/2022/11/2022-11-03-Folleto-SUNTvsASPA.pdf',
    category: 'Análisis',
  },
  {
    id: 'resistencia',
    title: 'Resistencia Sindical',
    description: 'Periódico sindical del SUNTUAP con 43 ediciones desde septiembre 2021.',
    iconName: 'FileText',
    webUrl: 'https://www.suntuapweb.com/resistencia-sindical/',
    category: 'Historia',
  },
  // TODO: Resistencia Sindical ediciones individuales pendientes
  // 43 ediciones con PDFs individuales, requiere storage backend
  // URLs: suntuapweb.com/project/resistencia-sindical-ed-{N}/
];

export const categories = ['Todos', 'Contratos', 'Estatutos', 'Legislación', 'Historia', 'Análisis'];
