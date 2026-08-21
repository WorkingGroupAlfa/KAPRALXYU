import type { SeedBrand } from '../types.js';

export const brands: SeedBrand[] = [
  {
    slug: 'daikin',
    websiteUrl: 'https://www.daikin.sk',
    // REVIEW: facts — verify against the product documentation / declaration of conformity.
    manufacturerName: 'Daikin Europe N.V.',
    manufacturerAddress: 'Zandvoordestraat 300, 8400 Oostende, Belgicko',
    manufacturerEmail: 'info@daikin.sk',
    // Extended warranty applies when a certified partner installs and registers the unit. REVIEW: confirm current SK terms.
    warrantyMonthsDefault: 60,
    translations: {
      sk: {
        name: 'Daikin',
        description:
          'Japonský výrobca klimatizácií a tepelných čerpadiel s európskou výrobou v Belgicku a Česku. Rady Sensira+ a Perfera patria k najtichším nástenným jednotkám na trhu.',
      },
      en: {
        name: 'Daikin',
        description:
          'Japanese manufacturer of air conditioners and heat pumps with European production in Belgium and Czechia. The Sensira+ and Perfera ranges are among the quietest wall-mounted units on the market.',
      },
      de: {
        name: 'Daikin',
        description:
          'Japanischer Hersteller von Klimaanlagen und Wärmepumpen mit europäischer Fertigung in Belgien und Tschechien. Die Baureihen Sensira+ und Perfera gehören zu den leisesten Wandgeräten am Markt.',
      },
      // REVIEW: native check
      uk: {
        name: 'Daikin',
        description:
          'Японський виробник кондиціонерів і теплових насосів із європейським виробництвом у Бельгії та Чехії. Серії Sensira+ і Perfera належать до найтихіших настінних блоків на ринку.',
      },
    },
  },
  {
    slug: 'mitsubishi-electric',
    websiteUrl: 'https://www.mitsubishi-les.com',
    // REVIEW: facts — manufacturer in Japan; EU responsible person per the declaration of conformity.
    manufacturerName: 'Mitsubishi Electric Corporation',
    manufacturerAddress: 'Tokyo Building, 2-7-3 Marunouchi, Chiyoda-ku, Tokyo, Japonsko',
    manufacturerEmail: 'info@mitsubishi-les.com',
    euResponsibleName: 'Mitsubishi Electric Europe B.V.',
    euResponsibleAddress: 'Mitsubishi-Electric-Platz 1, 40882 Ratingen, Nemecko',
    euResponsibleEmail: 'info@mitsubishi-les.com',
    warrantyMonthsDefault: 60,
    translations: {
      sk: {
        name: 'Mitsubishi Electric',
        description:
          'Japonský výrobca s dlhoročnou tradíciou v chladiacej technike. Nástenné jednotky MSZ-HR, MSZ-AP a dizajnová rada MSZ-LN Diamond ponúkajú výkony 2,5 až 7,1 kW.',
      },
      en: {
        name: 'Mitsubishi Electric',
        description:
          'Japanese manufacturer with a long tradition in refrigeration technology. The MSZ-HR, MSZ-AP wall units and the MSZ-LN Diamond design range cover 2.5 to 7.1 kW.',
      },
      de: {
        name: 'Mitsubishi Electric',
        description:
          'Japanischer Hersteller mit langer Tradition in der Kältetechnik. Die Wandgeräte MSZ-HR, MSZ-AP und die Designreihe MSZ-LN Diamond decken 2,5 bis 7,1 kW ab.',
      },
      // REVIEW: native check
      uk: {
        name: 'Mitsubishi Electric',
        description:
          'Японський виробник із давньою традицією в холодильній техніці. Настінні блоки MSZ-HR, MSZ-AP і дизайнерська серія MSZ-LN Diamond охоплюють потужності від 2,5 до 7,1 кВт.',
      },
    },
  },
];
