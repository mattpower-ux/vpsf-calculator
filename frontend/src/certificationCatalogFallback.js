const edition = (id, label, levels) => ({ id, label, levels });

export const fallbackCertificationCatalog = {
  version: 'certifications-v3-bundled',
  programs: [
    { id:'watersense-homes', name:'WaterSense labeled homes', editions:[edition('2.0','2.0 (February 2021)',['Certified'])] },
    { id:'energy-star-homes', name:'ENERGY STAR Certified Homes', editions:[edition('sfnh-3.2-rev14','Single-Family New Homes national 3.2 Rev.14',['Certified'])] },
    { id:'indoor-airplus', name:'EPA Indoor AirPlus', editions:[edition('2','Version 2 (July 2024)',['Certified','Gold'])] },
    { id:'leed-residential', name:'LEED residential', editions:[
      edition('homes-2008','LEED for Homes v2008',['Certified','Silver','Gold','Platinum']),
      edition('midrise-2010','Homes Midrise Pilot v2010',['Certified','Silver','Gold','Platinum']),
      edition('v4-homes-lowrise','v4 BD+C Homes and Multifamily Lowrise',['Certified','Silver','Gold','Platinum']),
      edition('v4-multifamily-midrise','v4 BD+C Multifamily Midrise',['Certified','Silver','Gold','Platinum']),
      edition('v4.1-single-family','v4.1 Residential Single Family',['Certified','Silver','Gold','Platinum']),
      edition('v4.1-multifamily','v4.1 Residential Multifamily',['Certified','Silver','Gold','Platinum']),
      edition('v4.1-multifamily-core-shell','v4.1 Residential Multifamily Core and Shell',['Certified','Silver','Gold','Platinum']),
    ] },
    { id:'ngbs-green', name:'NGBS Green', editions:[
      ...[2020,2025].flatMap(year => [
        edition(`${year}-new-construction`,`ICC 700 ${year}: New construction`,['Bronze','Silver','Gold','Emerald']),
        edition(`${year}-chapter-11`,`ICC 700 ${year}: Existing buildings, Chapter 11`,['Bronze','Silver','Gold','Emerald']),
        edition(`${year}-chapter-12`,`ICC 700 ${year}: Streamlined single-family, Chapter 12`,['Certified']),
      ]),
    ] },
    { id:'passive-house', name:'Phius / Passive House Institute', editions:[
      edition('phius-2024-26.1.2','Phius 2024, Guidebook 26.1.2',['CORE Performance','CORE Prescriptive','ZERO Performance']),
      edition('phi-v10c-passive-house','PHI v10c: Passive House',['Classic','Plus','Premium']),
      edition('phi-v10c-enerphit','PHI v10c: EnerPHit',['Classic','Plus','Premium']),
      edition('phi-v10c-low-energy','PHI v10c: Low Energy Building',['Certified']),
    ] },
    { id:'fortified', name:'FORTIFIED Home', editions:[
      edition('2025-hurricane','2025 FORTIFIED Home: Hurricane',['Roof','Silver','Gold']),
      edition('2025-high-wind','2025 FORTIFIED Home: High Wind',['Roof','Silver','Gold']),
    ] },
    { id:'wildfire-prepared-home', name:'Wildfire Prepared Home', editions:[edition('2025-12','December 2025',['Base','Plus'])] },
  ],
};
