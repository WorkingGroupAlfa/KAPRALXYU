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
          'Japonský výrobca klimatizácií a tepelných čerpadiel s európskou výrobou v Belgicku a Česku. V ponuke rady Stylish, Emura, Perfera, Ururu Sarara, Comfora a Sensira, kazetové, kanálové a multisplit systémy aj vetracie jednotky VAM.',
      },
      en: {
        name: 'Daikin',
        description:
          'Japanese manufacturer of air conditioners and heat pumps with European production in Belgium and Czechia. Ranges on offer: Stylish, Emura, Perfera, Ururu Sarara, Comfora and Sensira, plus cassette, ducted and multi-split systems and VAM ventilation units.',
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
          'Японський виробник кондиціонерів і теплових насосів із європейським виробництвом у Бельгії та Чехії. У пропозиції серії Stylish, Emura, Perfera, Ururu Sarara, Comfora і Sensira, касетні, канальні та мульти-спліт системи, а також вентиляційні установки VAM.',
      },
    },
  },
  {
    slug: 'samsung',
    websiteUrl: 'https://www.samsung.com/sk/',
    // REVIEW: facts — verify GPSR manufacturer / EU responsible person against the declaration of conformity.
    manufacturerName: 'Samsung Electronics Co., Ltd.',
    manufacturerAddress: '129 Samsung-ro, Yeongtong-gu, Suwon-si, Gyeonggi-do, Južná Kórea',
    warrantyMonthsDefault: 36,
    translations: {
      sk: {
        name: 'Samsung',
        description:
          'Juhokórejský výrobca klimatizácií s technológiou WindFree™ — chladenie bez prievanu cez tisíce mikrootvorov, ovládanie cez SmartThings a AI režimy. Rady WindFree Premiere, Elite, Avant, Comfort a kazetové jednotky WindFree Mini.',
      },
      en: {
        name: 'Samsung',
        description:
          'South Korean air-conditioning manufacturer with WindFree™ technology — draught-free cooling through thousands of micro-holes, SmartThings control and AI modes. WindFree Premiere, Elite, Avant, Comfort ranges and WindFree Mini cassettes.',
      },
      de: {
        name: 'Samsung',
        description:
          'South Korean air-conditioning manufacturer with WindFree™ technology — draught-free cooling, SmartThings control and AI modes.',
      },
      uk: {
        name: 'Samsung',
        description:
          'Південнокорейський виробник кондиціонерів із технологією WindFree™ — охолодження без протягів через тисячі мікроотворів, керування SmartThings і AI-режими. Серії WindFree Premiere, Elite, Avant, Comfort і касети WindFree Mini.',
      },
    },
  },
];
