export type RealmId =
  | 'cultivator'
  | 'jianghu'
  | 'yao'
  | 'demon'
  | 'dragon'
  | 'celestial'
  | 'underworld'
  | 'flora';

export interface RealmMeta {
  id: RealmId;
  label: string;
  range: string;
  summary: string;
}

export const REALM_LIST: RealmMeta[] = [
  { id: 'cultivator', label: 'Human Cultivators', range: 'C001–C160', summary: 'Sword sects, Daoists, alchemists, monks, and sect masters' },
  { id: 'jianghu', label: 'Mortal & Jianghu', range: 'C161–C256', summary: 'Royalty, scholars, generals, merchants, and martial sects' },
  { id: 'yao', label: 'Yao Beast-Kin', range: 'C257–C336', summary: 'Fox, wolf, tiger, serpent, crane, and mountain spirit kin' },
  { id: 'demon', label: 'Demon & Miao-Gu', range: 'C337–C384', summary: 'Horned demon generals, blood/shadow clans, and puppeteers' },
  { id: 'dragon', label: 'Dragon & Ocean-Folk', range: 'C385–C416', summary: 'Azure Dragon-Kin, Dragon Maidens, and Jiaoren sea guards' },
  { id: 'celestial', label: 'Celestials & Gods', range: 'C417–C448', summary: 'Heavenly generals, star/moon deities, and primordial gods' },
  { id: 'underworld', label: 'Underworld & Ghost', range: 'C449–C480', summary: 'Nether envoys, hell judges, ghost kings, and jiangshi' },
  { id: 'flora', label: 'Flora & Frontier', range: 'C481–C512', summary: 'Wood & flower spirits, ginseng elders, desert & ice tribes' },
];

export interface XianxiaCharacter {
  id: string;
  num: number;
  realm: RealmId;
  classKey: string;
  title: string;
  gender: 'Male' | 'Female';
  ageTier: 'Youth' | 'Young Adult' | 'Middle-Aged' | 'Elder';
  src: string;
}

export const XIANXIA_CHARACTERS: XianxiaCharacter[] = [
  {
    "id": "C001",
    "num": 1,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C001_kiem_tu_m_thieu_e4e4bf3c.png"
  },
  {
    "id": "C002",
    "num": 2,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C002_kiem_tu_m_thanh_cba4020b.png"
  },
  {
    "id": "C003",
    "num": 3,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C003_kiem_tu_m_trung_3163845e.png"
  },
  {
    "id": "C004",
    "num": 4,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C004_kiem_tu_m_lao_693928a4.png"
  },
  {
    "id": "C005",
    "num": 5,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C005_kiem_tu_f_thieu_551d1d26.png"
  },
  {
    "id": "C006",
    "num": 6,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C006_kiem_tu_f_thanh_5f07583b.png"
  },
  {
    "id": "C007",
    "num": 7,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C007_kiem_tu_f_trung_6c24d689.png"
  },
  {
    "id": "C008",
    "num": 8,
    "realm": "cultivator",
    "classKey": "kiem_tu",
    "title": "Sword Disciple",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C008_kiem_tu_f_lao_f0025a0e.png"
  },
  {
    "id": "C009",
    "num": 9,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C009_thuong_dan_m_thieu_4e7bff9b.png"
  },
  {
    "id": "C010",
    "num": 10,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C010_thuong_dan_m_thanh_302a193c.png"
  },
  {
    "id": "C011",
    "num": 11,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C011_thuong_dan_m_trung_a1c3406b.png"
  },
  {
    "id": "C012",
    "num": 12,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C012_thuong_dan_m_lao_408913be.png"
  },
  {
    "id": "C013",
    "num": 13,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C013_thuong_dan_f_thieu_db100be0.png"
  },
  {
    "id": "C014",
    "num": 14,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C014_thuong_dan_f_thanh_090b2d41.png"
  },
  {
    "id": "C015",
    "num": 15,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C015_thuong_dan_f_trung_736821f1.png"
  },
  {
    "id": "C016",
    "num": 16,
    "realm": "cultivator",
    "classKey": "thuong_dan",
    "title": "Commoner",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C016_thuong_dan_f_lao_64416e69.png"
  },
  {
    "id": "C017",
    "num": 17,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C017_thanh_van_kiem_m_thieu_02a3c7c1.png"
  },
  {
    "id": "C018",
    "num": 18,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C018_thanh_van_kiem_m_thanh_1a0ac4ec.png"
  },
  {
    "id": "C019",
    "num": 19,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C019_thanh_van_kiem_m_trung_6861fb2d.png"
  },
  {
    "id": "C020",
    "num": 20,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C020_thanh_van_kiem_m_lao_23fc13aa.png"
  },
  {
    "id": "C021",
    "num": 21,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C021_thanh_van_kiem_f_thieu_0f6bab52.png"
  },
  {
    "id": "C022",
    "num": 22,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C022_thanh_van_kiem_f_thanh_783e7039.png"
  },
  {
    "id": "C023",
    "num": 23,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C023_thanh_van_kiem_f_trung_74593858.png"
  },
  {
    "id": "C024",
    "num": 24,
    "realm": "cultivator",
    "classKey": "thanh_van_kiem",
    "title": "Azure Cloud Sword",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C024_thanh_van_kiem_f_lao_45fd6620.png"
  },
  {
    "id": "C025",
    "num": 25,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C025_tuyet_son_kiem_m_thieu_3a744248.png"
  },
  {
    "id": "C026",
    "num": 26,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C026_tuyet_son_kiem_m_thanh_57b16aa2.png"
  },
  {
    "id": "C027",
    "num": 27,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C027_tuyet_son_kiem_m_trung_77af4b7a.png"
  },
  {
    "id": "C028",
    "num": 28,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C028_tuyet_son_kiem_m_lao_a5ef319e.png"
  },
  {
    "id": "C029",
    "num": 29,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C029_tuyet_son_kiem_f_thieu_7b98b518.png"
  },
  {
    "id": "C030",
    "num": 30,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C030_tuyet_son_kiem_f_thanh_6bf70f14.png"
  },
  {
    "id": "C031",
    "num": 31,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C031_tuyet_son_kiem_f_trung_6d35674e.png"
  },
  {
    "id": "C032",
    "num": 32,
    "realm": "cultivator",
    "classKey": "tuyet_son_kiem",
    "title": "Snow Peak Sword",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C032_tuyet_son_kiem_f_lao_63943aff.png"
  },
  {
    "id": "C033",
    "num": 33,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C033_dan_duoc_su_m_thieu_beafe686.png"
  },
  {
    "id": "C034",
    "num": 34,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C034_dan_duoc_su_m_thanh_6ca87b40.png"
  },
  {
    "id": "C035",
    "num": 35,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C035_dan_duoc_su_m_trung_ebc12d79.png"
  },
  {
    "id": "C036",
    "num": 36,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C036_dan_duoc_su_m_lao_68eb9822.png"
  },
  {
    "id": "C037",
    "num": 37,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C037_dan_duoc_su_f_thieu_6d50ed63.png"
  },
  {
    "id": "C038",
    "num": 38,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C038_dan_duoc_su_f_thanh_5707d3b8.png"
  },
  {
    "id": "C039",
    "num": 39,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C039_dan_duoc_su_f_trung_57ee4ec6.png"
  },
  {
    "id": "C040",
    "num": 40,
    "realm": "cultivator",
    "classKey": "dan_duoc_su",
    "title": "Elixir Alchemist",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C040_dan_duoc_su_f_lao_b366ae7c.png"
  },
  {
    "id": "C041",
    "num": 41,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C041_luyen_khi_su_m_thieu_4bcb9662.png"
  },
  {
    "id": "C042",
    "num": 42,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C042_luyen_khi_su_m_thanh_b8e562fa.png"
  },
  {
    "id": "C043",
    "num": 43,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C043_luyen_khi_su_m_trung_cc6619e8.png"
  },
  {
    "id": "C044",
    "num": 44,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C044_luyen_khi_su_m_lao_c756a65c.png"
  },
  {
    "id": "C045",
    "num": 45,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C045_luyen_khi_su_f_thieu_9c715d73.png"
  },
  {
    "id": "C046",
    "num": 46,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C046_luyen_khi_su_f_thanh_a64050d5.png"
  },
  {
    "id": "C047",
    "num": 47,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C047_luyen_khi_su_f_trung_c86f55f4.png"
  },
  {
    "id": "C048",
    "num": 48,
    "realm": "cultivator",
    "classKey": "luyen_khi_su",
    "title": "Spirit Artificer",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C048_luyen_khi_su_f_lao_0ed9f8c9.png"
  },
  {
    "id": "C049",
    "num": 49,
    "realm": "cultivator",
    "classKey": "dao_si",
    "title": "Daoist Priest",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C049_dao_si_m_thieu_738079a4.png"
  },
  {
    "id": "C050",
    "num": 50,
    "realm": "cultivator",
    "classKey": "dao_si",
    "title": "Daoist Priest",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C050_dao_si_m_thanh_8495fa67.png"
  },
  {
    "id": "C051",
    "num": 51,
    "realm": "cultivator",
    "classKey": "dao_si",
    "title": "Daoist Priest",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C051_dao_si_m_trung_10174104.png"
  },
  {
    "id": "C052",
    "num": 52,
    "realm": "cultivator",
    "classKey": "dao_si",
    "title": "Daoist Priest",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C052_dao_si_m_lao_0dd795ae.png"
  },
  {
    "id": "C053",
    "num": 53,
    "realm": "cultivator",
    "classKey": "dao_co",
    "title": "Daoist Priestess",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C053_dao_co_f_thieu_f61ae692.png"
  },
  {
    "id": "C054",
    "num": 54,
    "realm": "cultivator",
    "classKey": "dao_co",
    "title": "Daoist Priestess",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C054_dao_co_f_thanh_2830d8fd.png"
  },
  {
    "id": "C055",
    "num": 55,
    "realm": "cultivator",
    "classKey": "dao_co",
    "title": "Daoist Priestess",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C055_dao_co_f_trung_b6d50c41.png"
  },
  {
    "id": "C056",
    "num": 56,
    "realm": "cultivator",
    "classKey": "dao_co",
    "title": "Daoist Priestess",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C056_dao_co_f_lao_67678280.png"
  },
  {
    "id": "C057",
    "num": 57,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C057_phu_tran_su_m_thieu_a239f2fd.png"
  },
  {
    "id": "C058",
    "num": 58,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C058_phu_tran_su_m_thanh_6eb4458b.png"
  },
  {
    "id": "C059",
    "num": 59,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C059_phu_tran_su_m_trung_bb42f52b.png"
  },
  {
    "id": "C060",
    "num": 60,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C060_phu_tran_su_m_lao_3c3d288d.png"
  },
  {
    "id": "C061",
    "num": 61,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C061_phu_tran_su_f_thieu_404aceaf.png"
  },
  {
    "id": "C062",
    "num": 62,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C062_phu_tran_su_f_thanh_1a3bd68c.png"
  },
  {
    "id": "C063",
    "num": 63,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C063_phu_tran_su_f_trung_983dfba8.png"
  },
  {
    "id": "C064",
    "num": 64,
    "realm": "cultivator",
    "classKey": "phu_tran_su",
    "title": "Talisman Master",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C064_phu_tran_su_f_lao_fffe21b9.png"
  },
  {
    "id": "C065",
    "num": 65,
    "realm": "cultivator",
    "classKey": "phat_tu",
    "title": "Buddhist Monk",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C065_phat_tu_m_thieu_5b517d04.png"
  },
  {
    "id": "C066",
    "num": 66,
    "realm": "cultivator",
    "classKey": "phat_tu",
    "title": "Buddhist Monk",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C066_phat_tu_m_thanh_0bb4ef8b.png"
  },
  {
    "id": "C067",
    "num": 67,
    "realm": "cultivator",
    "classKey": "phat_tu",
    "title": "Buddhist Monk",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C067_phat_tu_m_trung_2968dd5b.png"
  },
  {
    "id": "C068",
    "num": 68,
    "realm": "cultivator",
    "classKey": "phat_tu",
    "title": "Buddhist Monk",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C068_phat_tu_m_lao_7933839e.png"
  },
  {
    "id": "C069",
    "num": 69,
    "realm": "cultivator",
    "classKey": "vo_tang",
    "title": "Martial Monk",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C069_vo_tang_m_thieu_552ef6a4.png"
  },
  {
    "id": "C070",
    "num": 70,
    "realm": "cultivator",
    "classKey": "vo_tang",
    "title": "Martial Monk",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C070_vo_tang_m_thanh_97985448.png"
  },
  {
    "id": "C071",
    "num": 71,
    "realm": "cultivator",
    "classKey": "vo_tang",
    "title": "Martial Monk",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C071_vo_tang_m_trung_06b7a305.png"
  },
  {
    "id": "C072",
    "num": 72,
    "realm": "cultivator",
    "classKey": "vo_tang",
    "title": "Martial Monk",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C072_vo_tang_m_lao_7e1b1a5b.png"
  },
  {
    "id": "C073",
    "num": 73,
    "realm": "cultivator",
    "classKey": "ni_co",
    "title": "Buddhist Nun",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C073_ni_co_f_thieu_f3b35551.png"
  },
  {
    "id": "C074",
    "num": 74,
    "realm": "cultivator",
    "classKey": "ni_co",
    "title": "Buddhist Nun",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C074_ni_co_f_thanh_f2b9ebd0.png"
  },
  {
    "id": "C075",
    "num": 75,
    "realm": "cultivator",
    "classKey": "ni_co",
    "title": "Buddhist Nun",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C075_ni_co_f_trung_7cadeb4c.png"
  },
  {
    "id": "C076",
    "num": 76,
    "realm": "cultivator",
    "classKey": "ni_co",
    "title": "Buddhist Nun",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C076_ni_co_f_lao_b1d0bd86.png"
  },
  {
    "id": "C077",
    "num": 77,
    "realm": "cultivator",
    "classKey": "cu_si_ni",
    "title": "Lay Devotee",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C077_cu_si_ni_f_thieu_1c36b9a0.png"
  },
  {
    "id": "C078",
    "num": 78,
    "realm": "cultivator",
    "classKey": "cu_si_ni",
    "title": "Lay Devotee",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C078_cu_si_ni_f_thanh_0d09e17a.png"
  },
  {
    "id": "C079",
    "num": 79,
    "realm": "cultivator",
    "classKey": "cu_si_ni",
    "title": "Lay Devotee",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C079_cu_si_ni_f_trung_a2fbb07a.png"
  },
  {
    "id": "C080",
    "num": 80,
    "realm": "cultivator",
    "classKey": "cu_si_ni",
    "title": "Lay Devotee",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C080_cu_si_ni_f_lao_08635fab.png"
  },
  {
    "id": "C081",
    "num": 81,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C081_the_tu_m_thieu_f864839e.png"
  },
  {
    "id": "C082",
    "num": 82,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C082_the_tu_m_thanh_48876b4f.png"
  },
  {
    "id": "C083",
    "num": 83,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C083_the_tu_m_trung_3278f7dc.png"
  },
  {
    "id": "C084",
    "num": 84,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C084_the_tu_m_lao_15d53e02.png"
  },
  {
    "id": "C085",
    "num": 85,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C085_the_tu_f_thieu_447a49e4.png"
  },
  {
    "id": "C086",
    "num": 86,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C086_the_tu_f_thanh_4ae9e5f2.png"
  },
  {
    "id": "C087",
    "num": 87,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C087_the_tu_f_trung_c1d7855c.png"
  },
  {
    "id": "C088",
    "num": 88,
    "realm": "cultivator",
    "classKey": "the_tu",
    "title": "Body Cultivator",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C088_the_tu_f_lao_8b294809.png"
  },
  {
    "id": "C089",
    "num": 89,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C089_tieu_su_m_thieu_db551653.png"
  },
  {
    "id": "C090",
    "num": 90,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C090_tieu_su_m_thanh_92b68dad.png"
  },
  {
    "id": "C091",
    "num": 91,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C091_tieu_su_m_trung_0bc48a29.png"
  },
  {
    "id": "C092",
    "num": 92,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C092_tieu_su_m_lao_24e04fe5.png"
  },
  {
    "id": "C093",
    "num": 93,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C093_tieu_su_f_thieu_04b3acd9.png"
  },
  {
    "id": "C094",
    "num": 94,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C094_tieu_su_f_thanh_29bf657b.png"
  },
  {
    "id": "C095",
    "num": 95,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C095_tieu_su_f_trung_fb9de777.png"
  },
  {
    "id": "C096",
    "num": 96,
    "realm": "cultivator",
    "classKey": "tieu_su",
    "title": "Xiao Disciple",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C096_tieu_su_f_lao_ee0d6ba8.png"
  },
  {
    "id": "C097",
    "num": 97,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C097_tan_tu_m_thieu_f0401e35.png"
  },
  {
    "id": "C098",
    "num": 98,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C098_tan_tu_m_thanh_b4ebacf6.png"
  },
  {
    "id": "C099",
    "num": 99,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C099_tan_tu_m_trung_471c83bc.png"
  },
  {
    "id": "C100",
    "num": 100,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C100_tan_tu_m_lao_09d3e5c1.png"
  },
  {
    "id": "C101",
    "num": 101,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C101_tan_tu_f_thieu_3994bcff.png"
  },
  {
    "id": "C102",
    "num": 102,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C102_tan_tu_f_thanh_15276deb.png"
  },
  {
    "id": "C103",
    "num": 103,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C103_tan_tu_f_trung_f385f96e.png"
  },
  {
    "id": "C104",
    "num": 104,
    "realm": "cultivator",
    "classKey": "tan_tu",
    "title": "Rogue Cultivator",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C104_tan_tu_f_lao_af0ad41d.png"
  },
  {
    "id": "C105",
    "num": 105,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C105_tho_san_yeu_m_thieu_256a8217.png"
  },
  {
    "id": "C106",
    "num": 106,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C106_tho_san_yeu_m_thanh_ce96ce91.png"
  },
  {
    "id": "C107",
    "num": 107,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C107_tho_san_yeu_m_trung_474d83a5.png"
  },
  {
    "id": "C108",
    "num": 108,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C108_tho_san_yeu_m_lao_49fb6369.png"
  },
  {
    "id": "C109",
    "num": 109,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C109_tho_san_yeu_f_thieu_6556c343.png"
  },
  {
    "id": "C110",
    "num": 110,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C110_tho_san_yeu_f_thanh_4841250a.png"
  },
  {
    "id": "C111",
    "num": 111,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C111_tho_san_yeu_f_trung_cbe54f8c.png"
  },
  {
    "id": "C112",
    "num": 112,
    "realm": "cultivator",
    "classKey": "tho_san_yeu",
    "title": "Yao Hunter",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C112_tho_san_yeu_f_lao_30421147.png"
  },
  {
    "id": "C113",
    "num": 113,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C113_thu_sinh_m_thieu_3d9bb75f.png"
  },
  {
    "id": "C114",
    "num": 114,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C114_thu_sinh_m_thanh_113811ca.png"
  },
  {
    "id": "C115",
    "num": 115,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C115_thu_sinh_m_trung_baa6a3a4.png"
  },
  {
    "id": "C116",
    "num": 116,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C116_thu_sinh_m_lao_9f3c8bf7.png"
  },
  {
    "id": "C117",
    "num": 117,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C117_thu_sinh_f_thieu_6bc534d8.png"
  },
  {
    "id": "C118",
    "num": 118,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C118_thu_sinh_f_thanh_02088d0c.png"
  },
  {
    "id": "C119",
    "num": 119,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C119_thu_sinh_f_trung_f8240cc1.png"
  },
  {
    "id": "C120",
    "num": 120,
    "realm": "cultivator",
    "classKey": "thu_sinh",
    "title": "Scholar",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C120_thu_sinh_f_lao_78777715.png"
  },
  {
    "id": "C121",
    "num": 121,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C121_cam_su_m_thieu_1dcf8af6.png"
  },
  {
    "id": "C122",
    "num": 122,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C122_cam_su_m_thanh_ddaf448f.png"
  },
  {
    "id": "C123",
    "num": 123,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C123_cam_su_m_trung_b1a2729a.png"
  },
  {
    "id": "C124",
    "num": 124,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C124_cam_su_m_lao_0cd9d4d9.png"
  },
  {
    "id": "C125",
    "num": 125,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C125_cam_su_f_thieu_f1ab61eb.png"
  },
  {
    "id": "C126",
    "num": 126,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C126_cam_su_f_thanh_89bb44e3.png"
  },
  {
    "id": "C127",
    "num": 127,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C127_cam_su_f_trung_e0301714.png"
  },
  {
    "id": "C128",
    "num": 128,
    "realm": "cultivator",
    "classKey": "cam_su",
    "title": "Guqin Musician",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C128_cam_su_f_lao_ed969a5f.png"
  },
  {
    "id": "C129",
    "num": 129,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C129_sat_thu_m_thieu_ecd14233.png"
  },
  {
    "id": "C130",
    "num": 130,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C130_sat_thu_m_thanh_c6e0ab32.png"
  },
  {
    "id": "C131",
    "num": 131,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C131_sat_thu_m_trung_4c198acc.png"
  },
  {
    "id": "C132",
    "num": 132,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C132_sat_thu_m_lao_d7f53c46.png"
  },
  {
    "id": "C133",
    "num": 133,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C133_sat_thu_f_thieu_2a8e72ae.png"
  },
  {
    "id": "C134",
    "num": 134,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C134_sat_thu_f_thanh_3f802b6b.png"
  },
  {
    "id": "C135",
    "num": 135,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C135_sat_thu_f_trung_5d891fb8.png"
  },
  {
    "id": "C136",
    "num": 136,
    "realm": "cultivator",
    "classKey": "sat_thu",
    "title": "Shadow Assassin",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C136_sat_thu_f_lao_e8704e42.png"
  },
  {
    "id": "C137",
    "num": 137,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C137_doc_su_m_thieu_33d8f66c.png"
  },
  {
    "id": "C138",
    "num": 138,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C138_doc_su_m_thanh_de6fc114.png"
  },
  {
    "id": "C139",
    "num": 139,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C139_doc_su_m_trung_2878b0b4.png"
  },
  {
    "id": "C140",
    "num": 140,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C140_doc_su_m_lao_52a4b278.png"
  },
  {
    "id": "C141",
    "num": 141,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C141_doc_su_f_thieu_8d709bd7.png"
  },
  {
    "id": "C142",
    "num": 142,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C142_doc_su_f_thanh_d2b09338.png"
  },
  {
    "id": "C143",
    "num": 143,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C143_doc_su_f_trung_d90ec685.png"
  },
  {
    "id": "C144",
    "num": 144,
    "realm": "cultivator",
    "classKey": "doc_su",
    "title": "Poison Master",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C144_doc_su_f_lao_c352ba6b.png"
  },
  {
    "id": "C145",
    "num": 145,
    "realm": "cultivator",
    "classKey": "thanh_tu",
    "title": "Sacred Son",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C145_thanh_tu_m_thieu_b8c87968.png"
  },
  {
    "id": "C146",
    "num": 146,
    "realm": "cultivator",
    "classKey": "thanh_tu",
    "title": "Sacred Son",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C146_thanh_tu_m_thanh_4ac91595.png"
  },
  {
    "id": "C147",
    "num": 147,
    "realm": "cultivator",
    "classKey": "thanh_tu",
    "title": "Sacred Son",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C147_thanh_tu_m_trung_c53fbde9.png"
  },
  {
    "id": "C148",
    "num": 148,
    "realm": "cultivator",
    "classKey": "thanh_tu",
    "title": "Sacred Son",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C148_thanh_tu_m_lao_c0dee15e.png"
  },
  {
    "id": "C149",
    "num": 149,
    "realm": "cultivator",
    "classKey": "thanh_nu",
    "title": "Holy Maiden",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C149_thanh_nu_f_thieu_5a7e0b35.png"
  },
  {
    "id": "C150",
    "num": 150,
    "realm": "cultivator",
    "classKey": "thanh_nu",
    "title": "Holy Maiden",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C150_thanh_nu_f_thanh_1aa6b8c2.png"
  },
  {
    "id": "C151",
    "num": 151,
    "realm": "cultivator",
    "classKey": "thanh_nu",
    "title": "Holy Maiden",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C151_thanh_nu_f_trung_eac1b540.png"
  },
  {
    "id": "C152",
    "num": 152,
    "realm": "cultivator",
    "classKey": "thanh_nu",
    "title": "Holy Maiden",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C152_thanh_nu_f_lao_39f1b62b.png"
  },
  {
    "id": "C153",
    "num": 153,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C153_chuong_mon_m_thieu_42bddd29.png"
  },
  {
    "id": "C154",
    "num": 154,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C154_chuong_mon_m_thanh_8fd7239b.png"
  },
  {
    "id": "C155",
    "num": 155,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C155_chuong_mon_m_trung_bae92a96.png"
  },
  {
    "id": "C156",
    "num": 156,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C156_chuong_mon_m_lao_b3c29ffa.png"
  },
  {
    "id": "C157",
    "num": 157,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C157_chuong_mon_f_thieu_da637b4b.png"
  },
  {
    "id": "C158",
    "num": 158,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C158_chuong_mon_f_thanh_5c3ed415.png"
  },
  {
    "id": "C159",
    "num": 159,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C159_chuong_mon_f_trung_d547d6a2.png"
  },
  {
    "id": "C160",
    "num": 160,
    "realm": "cultivator",
    "classKey": "chuong_mon",
    "title": "Sect Master",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C160_chuong_mon_f_lao_dd84636f.png"
  },
  {
    "id": "C161",
    "num": 161,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C161_hoang_toc_m_thieu_85b22ee3.png"
  },
  {
    "id": "C162",
    "num": 162,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C162_hoang_toc_m_thanh_656a66b2.png"
  },
  {
    "id": "C163",
    "num": 163,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C163_hoang_toc_m_trung_bf505fab.png"
  },
  {
    "id": "C164",
    "num": 164,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C164_hoang_toc_m_lao_97713b91.png"
  },
  {
    "id": "C165",
    "num": 165,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C165_hoang_toc_f_thieu_e4a9fa5e.png"
  },
  {
    "id": "C166",
    "num": 166,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C166_hoang_toc_f_thanh_cc2f58aa.png"
  },
  {
    "id": "C167",
    "num": 167,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C167_hoang_toc_f_trung_de602d5e.png"
  },
  {
    "id": "C168",
    "num": 168,
    "realm": "jianghu",
    "classKey": "hoang_toc",
    "title": "Imperial Royal",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C168_hoang_toc_f_lao_8e7ed045.png"
  },
  {
    "id": "C169",
    "num": 169,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C169_quy_toc_m_thieu_b4933d3b.png"
  },
  {
    "id": "C170",
    "num": 170,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C170_quy_toc_m_thanh_323d248a.png"
  },
  {
    "id": "C171",
    "num": 171,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C171_quy_toc_m_trung_a99dd2ee.png"
  },
  {
    "id": "C172",
    "num": 172,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C172_quy_toc_m_lao_6e61b984.png"
  },
  {
    "id": "C173",
    "num": 173,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C173_quy_toc_f_thieu_99fec896.png"
  },
  {
    "id": "C174",
    "num": 174,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C174_quy_toc_f_thanh_64a447b6.png"
  },
  {
    "id": "C175",
    "num": 175,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C175_quy_toc_f_trung_88b1ab90.png"
  },
  {
    "id": "C176",
    "num": 176,
    "realm": "jianghu",
    "classKey": "quy_toc",
    "title": "Noble Aristocrat",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C176_quy_toc_f_lao_79cf1379.png"
  },
  {
    "id": "C177",
    "num": 177,
    "realm": "jianghu",
    "classKey": "quan_van",
    "title": "Civil Official",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C177_quan_van_m_thieu_d5b9c9fc.png"
  },
  {
    "id": "C178",
    "num": 178,
    "realm": "jianghu",
    "classKey": "quan_van",
    "title": "Civil Official",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C178_quan_van_m_thanh_840b5ac5.png"
  },
  {
    "id": "C179",
    "num": 179,
    "realm": "jianghu",
    "classKey": "quan_van",
    "title": "Civil Official",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C179_quan_van_m_trung_cb074d31.png"
  },
  {
    "id": "C180",
    "num": 180,
    "realm": "jianghu",
    "classKey": "quan_van",
    "title": "Civil Official",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C180_quan_van_m_lao_5a486638.png"
  },
  {
    "id": "C181",
    "num": 181,
    "realm": "jianghu",
    "classKey": "quan_vo",
    "title": "Military Officer",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C181_quan_vo_m_thieu_e57253e9.png"
  },
  {
    "id": "C182",
    "num": 182,
    "realm": "jianghu",
    "classKey": "quan_vo",
    "title": "Military Officer",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C182_quan_vo_m_thanh_51ca73ca.png"
  },
  {
    "id": "C183",
    "num": 183,
    "realm": "jianghu",
    "classKey": "quan_vo",
    "title": "Military Officer",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C183_quan_vo_m_trung_3b3ca203.png"
  },
  {
    "id": "C184",
    "num": 184,
    "realm": "jianghu",
    "classKey": "quan_vo",
    "title": "Military Officer",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C184_quan_vo_m_lao_8c9f2b1c.png"
  },
  {
    "id": "C185",
    "num": 185,
    "realm": "jianghu",
    "classKey": "nu_quan",
    "title": "Lady Official",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C185_nu_quan_f_thieu_4dca4ddf.png"
  },
  {
    "id": "C186",
    "num": 186,
    "realm": "jianghu",
    "classKey": "nu_quan",
    "title": "Lady Official",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C186_nu_quan_f_thanh_5a0652f6.png"
  },
  {
    "id": "C187",
    "num": 187,
    "realm": "jianghu",
    "classKey": "nu_quan",
    "title": "Lady Official",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C187_nu_quan_f_trung_4d5d839a.png"
  },
  {
    "id": "C188",
    "num": 188,
    "realm": "jianghu",
    "classKey": "nu_quan",
    "title": "Lady Official",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C188_nu_quan_f_lao_0b544365.png"
  },
  {
    "id": "C189",
    "num": 189,
    "realm": "jianghu",
    "classKey": "nu_tuong",
    "title": "Valkyrie General",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C189_nu_tuong_f_thieu_3af67dae.png"
  },
  {
    "id": "C190",
    "num": 190,
    "realm": "jianghu",
    "classKey": "nu_tuong",
    "title": "Valkyrie General",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C190_nu_tuong_f_thanh_5da57e0f.png"
  },
  {
    "id": "C191",
    "num": 191,
    "realm": "jianghu",
    "classKey": "nu_tuong",
    "title": "Valkyrie General",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C191_nu_tuong_f_trung_8e8ba165.png"
  },
  {
    "id": "C192",
    "num": 192,
    "realm": "jianghu",
    "classKey": "nu_tuong",
    "title": "Valkyrie General",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C192_nu_tuong_f_lao_f75496d3.png"
  },
  {
    "id": "C193",
    "num": 193,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C193_thuong_nhan_m_thieu_12fa1d71.png"
  },
  {
    "id": "C194",
    "num": 194,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C194_thuong_nhan_m_thanh_de4f6b5b.png"
  },
  {
    "id": "C195",
    "num": 195,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C195_thuong_nhan_m_trung_2b518429.png"
  },
  {
    "id": "C196",
    "num": 196,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C196_thuong_nhan_m_lao_a7feee74.png"
  },
  {
    "id": "C197",
    "num": 197,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C197_thuong_nhan_f_thieu_bf6b865f.png"
  },
  {
    "id": "C198",
    "num": 198,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C198_thuong_nhan_f_thanh_946aae84.png"
  },
  {
    "id": "C199",
    "num": 199,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C199_thuong_nhan_f_trung_e90039e8.png"
  },
  {
    "id": "C200",
    "num": 200,
    "realm": "jianghu",
    "classKey": "thuong_nhan",
    "title": "Merchant",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C200_thuong_nhan_f_lao_15d42d6d.png"
  },
  {
    "id": "C201",
    "num": 201,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C201_tho_thu_cong_m_thieu_8f6afd2e.png"
  },
  {
    "id": "C202",
    "num": 202,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C202_tho_thu_cong_m_thanh_48353a7c.png"
  },
  {
    "id": "C203",
    "num": 203,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C203_tho_thu_cong_m_trung_265e2436.png"
  },
  {
    "id": "C204",
    "num": 204,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C204_tho_thu_cong_m_lao_d760b43f.png"
  },
  {
    "id": "C205",
    "num": 205,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C205_tho_thu_cong_f_thieu_d6e10f90.png"
  },
  {
    "id": "C206",
    "num": 206,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C206_tho_thu_cong_f_thanh_7d156970.png"
  },
  {
    "id": "C207",
    "num": 207,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C207_tho_thu_cong_f_trung_574d736f.png"
  },
  {
    "id": "C208",
    "num": 208,
    "realm": "jianghu",
    "classKey": "tho_thu_cong",
    "title": "Artisan",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C208_tho_thu_cong_f_lao_64a06573.png"
  },
  {
    "id": "C209",
    "num": 209,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C209_nong_dan_m_thieu_2fa0d40a.png"
  },
  {
    "id": "C210",
    "num": 210,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C210_nong_dan_m_thanh_ae114c79.png"
  },
  {
    "id": "C211",
    "num": 211,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C211_nong_dan_m_trung_fd360f23.png"
  },
  {
    "id": "C212",
    "num": 212,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C212_nong_dan_m_lao_786fb809.png"
  },
  {
    "id": "C213",
    "num": 213,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C213_nong_dan_f_thieu_b80644b5.png"
  },
  {
    "id": "C214",
    "num": 214,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C214_nong_dan_f_thanh_cb3c6fd1.png"
  },
  {
    "id": "C215",
    "num": 215,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C215_nong_dan_f_trung_73deba50.png"
  },
  {
    "id": "C216",
    "num": 216,
    "realm": "jianghu",
    "classKey": "nong_dan",
    "title": "Farmer",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C216_nong_dan_f_lao_1b3130ec.png"
  },
  {
    "id": "C217",
    "num": 217,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C217_ngu_ong_m_thieu_34adfb45.png"
  },
  {
    "id": "C218",
    "num": 218,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C218_ngu_ong_m_thanh_ac55a48a.png"
  },
  {
    "id": "C219",
    "num": 219,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C219_ngu_ong_m_trung_6069afa8.png"
  },
  {
    "id": "C220",
    "num": 220,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C220_ngu_ong_m_lao_2c9a122b.png"
  },
  {
    "id": "C221",
    "num": 221,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C221_ngu_ong_f_thieu_fd9c8383.png"
  },
  {
    "id": "C222",
    "num": 222,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C222_ngu_ong_f_thanh_d66cdd4a.png"
  },
  {
    "id": "C223",
    "num": 223,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C223_ngu_ong_f_trung_90478e1c.png"
  },
  {
    "id": "C224",
    "num": 224,
    "realm": "jianghu",
    "classKey": "ngu_ong",
    "title": "Fisher",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C224_ngu_ong_f_lao_5615f536.png"
  },
  {
    "id": "C225",
    "num": 225,
    "realm": "jianghu",
    "classKey": "nghe_nhan",
    "title": "Craftsman",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C225_nghe_nhan_m_thieu_8d9abd1a.png"
  },
  {
    "id": "C226",
    "num": 226,
    "realm": "jianghu",
    "classKey": "nghe_nhan",
    "title": "Craftsman",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C226_nghe_nhan_m_thanh_395b4e71.png"
  },
  {
    "id": "C227",
    "num": 227,
    "realm": "jianghu",
    "classKey": "nghe_nhan",
    "title": "Craftsman",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C227_nghe_nhan_m_trung_48be8642.png"
  },
  {
    "id": "C228",
    "num": 228,
    "realm": "jianghu",
    "classKey": "nghe_nhan",
    "title": "Craftsman",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C228_nghe_nhan_m_lao_a2aa8af6.png"
  },
  {
    "id": "C229",
    "num": 229,
    "realm": "jianghu",
    "classKey": "vu_nu",
    "title": "Dancer",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C229_vu_nu_f_thieu_0a72ca7d.png"
  },
  {
    "id": "C230",
    "num": 230,
    "realm": "jianghu",
    "classKey": "vu_nu",
    "title": "Dancer",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C230_vu_nu_f_thanh_63db62dd.png"
  },
  {
    "id": "C231",
    "num": 231,
    "realm": "jianghu",
    "classKey": "vu_nu",
    "title": "Dancer",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C231_vu_nu_f_trung_3ad85792.png"
  },
  {
    "id": "C232",
    "num": 232,
    "realm": "jianghu",
    "classKey": "vu_nu",
    "title": "Dancer",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C232_vu_nu_f_lao_bf845abc.png"
  },
  {
    "id": "C233",
    "num": 233,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C233_dao_hat_m_thieu_192923a8.png"
  },
  {
    "id": "C234",
    "num": 234,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C234_dao_hat_m_thanh_22347e04.png"
  },
  {
    "id": "C235",
    "num": 235,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C235_dao_hat_m_trung_e623175c.png"
  },
  {
    "id": "C236",
    "num": 236,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C236_dao_hat_m_lao_c433a7b9.png"
  },
  {
    "id": "C237",
    "num": 237,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C237_dao_hat_f_thieu_4d1bcf63.png"
  },
  {
    "id": "C238",
    "num": 238,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C238_dao_hat_f_thanh_cf28695b.png"
  },
  {
    "id": "C239",
    "num": 239,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C239_dao_hat_f_trung_f28c9bd8.png"
  },
  {
    "id": "C240",
    "num": 240,
    "realm": "jianghu",
    "classKey": "dao_hat",
    "title": "Opera Performer",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C240_dao_hat_f_lao_eea45ded.png"
  },
  {
    "id": "C241",
    "num": 241,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C241_cai_bang_m_thieu_2fdd8a45.png"
  },
  {
    "id": "C242",
    "num": 242,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C242_cai_bang_m_thanh_c2d0fb89.png"
  },
  {
    "id": "C243",
    "num": 243,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C243_cai_bang_m_trung_056f5a11.png"
  },
  {
    "id": "C244",
    "num": 244,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C244_cai_bang_m_lao_cf4a960e.png"
  },
  {
    "id": "C245",
    "num": 245,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C245_cai_bang_f_thieu_1e8cf074.png"
  },
  {
    "id": "C246",
    "num": 246,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C246_cai_bang_f_thanh_00f3a579.png"
  },
  {
    "id": "C247",
    "num": 247,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C247_cai_bang_f_trung_e10a5b96.png"
  },
  {
    "id": "C248",
    "num": 248,
    "realm": "jianghu",
    "classKey": "cai_bang",
    "title": "Beggar Sect",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C248_cai_bang_f_lao_69444a4f.png"
  },
  {
    "id": "C249",
    "num": 249,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C249_son_tac_m_thieu_dc5d4644.png"
  },
  {
    "id": "C250",
    "num": 250,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C250_son_tac_m_thanh_2ed40e34.png"
  },
  {
    "id": "C251",
    "num": 251,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C251_son_tac_m_trung_cdca1996.png"
  },
  {
    "id": "C252",
    "num": 252,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C252_son_tac_m_lao_dac635e0.png"
  },
  {
    "id": "C253",
    "num": 253,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C253_son_tac_f_thieu_af7d8cf1.png"
  },
  {
    "id": "C254",
    "num": 254,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C254_son_tac_f_thanh_a49c50f4.png"
  },
  {
    "id": "C255",
    "num": 255,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C255_son_tac_f_trung_0e8b5b73.png"
  },
  {
    "id": "C256",
    "num": 256,
    "realm": "jianghu",
    "classKey": "son_tac",
    "title": "Mountain Bandit",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C256_son_tac_f_lao_69794d79.png"
  },
  {
    "id": "C257",
    "num": 257,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C257_ho_yeu_quy_m_thieu_503aeb56.png"
  },
  {
    "id": "C258",
    "num": 258,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C258_ho_yeu_quy_m_thanh_f9ffaf67.png"
  },
  {
    "id": "C259",
    "num": 259,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C259_ho_yeu_quy_m_trung_0f69aa25.png"
  },
  {
    "id": "C260",
    "num": 260,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C260_ho_yeu_quy_m_lao_a1605137.png"
  },
  {
    "id": "C261",
    "num": 261,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C261_ho_yeu_quy_f_thieu_39673237.png"
  },
  {
    "id": "C262",
    "num": 262,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C262_ho_yeu_quy_f_thanh_6acef0ef.png"
  },
  {
    "id": "C263",
    "num": 263,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C263_ho_yeu_quy_f_trung_a15dc86f.png"
  },
  {
    "id": "C264",
    "num": 264,
    "realm": "yao",
    "classKey": "ho_yeu_quy",
    "title": "Fox Yao Noble",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C264_ho_yeu_quy_f_lao_13aa51da.png"
  },
  {
    "id": "C265",
    "num": 265,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C265_ho_yeu_dan_m_thieu_da1891ad.png"
  },
  {
    "id": "C266",
    "num": 266,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C266_ho_yeu_dan_m_thanh_6136de65.png"
  },
  {
    "id": "C267",
    "num": 267,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C267_ho_yeu_dan_m_trung_f5bf2e85.png"
  },
  {
    "id": "C268",
    "num": 268,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C268_ho_yeu_dan_m_lao_03f53816.png"
  },
  {
    "id": "C269",
    "num": 269,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C269_ho_yeu_dan_f_thieu_1fa8fa8a.png"
  },
  {
    "id": "C270",
    "num": 270,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C270_ho_yeu_dan_f_thanh_e31ea794.png"
  },
  {
    "id": "C271",
    "num": 271,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C271_ho_yeu_dan_f_trung_102722dd.png"
  },
  {
    "id": "C272",
    "num": 272,
    "realm": "yao",
    "classKey": "ho_yeu_dan",
    "title": "Fox Yao",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C272_ho_yeu_dan_f_lao_cde7d99f.png"
  },
  {
    "id": "C273",
    "num": 273,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C273_lang_yeu_m_thieu_bf15ec07.png"
  },
  {
    "id": "C274",
    "num": 274,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C274_lang_yeu_m_thanh_028b2a81.png"
  },
  {
    "id": "C275",
    "num": 275,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C275_lang_yeu_m_trung_1eb7fa06.png"
  },
  {
    "id": "C276",
    "num": 276,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C276_lang_yeu_m_lao_1f8d99e7.png"
  },
  {
    "id": "C277",
    "num": 277,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C277_lang_yeu_f_thieu_e8c88a1e.png"
  },
  {
    "id": "C278",
    "num": 278,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C278_lang_yeu_f_thanh_12c33300.png"
  },
  {
    "id": "C279",
    "num": 279,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C279_lang_yeu_f_trung_f1233bba.png"
  },
  {
    "id": "C280",
    "num": 280,
    "realm": "yao",
    "classKey": "lang_yeu",
    "title": "Wolf Yao",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C280_lang_yeu_f_lao_f54c3283.png"
  },
  {
    "id": "C281",
    "num": 281,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C281_ho_yeu_chien_m_thieu_53413ad4.png"
  },
  {
    "id": "C282",
    "num": 282,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C282_ho_yeu_chien_m_thanh_9674a777.png"
  },
  {
    "id": "C283",
    "num": 283,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C283_ho_yeu_chien_m_trung_e35ea7a1.png"
  },
  {
    "id": "C284",
    "num": 284,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C284_ho_yeu_chien_m_lao_edfd1c5a.png"
  },
  {
    "id": "C285",
    "num": 285,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C285_ho_yeu_chien_f_thieu_08a7f071.png"
  },
  {
    "id": "C286",
    "num": 286,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C286_ho_yeu_chien_f_thanh_6e8eb75f.png"
  },
  {
    "id": "C287",
    "num": 287,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C287_ho_yeu_chien_f_trung_1c0c9339.png"
  },
  {
    "id": "C288",
    "num": 288,
    "realm": "yao",
    "classKey": "ho_yeu_chien",
    "title": "Tiger Yao Warrior",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C288_ho_yeu_chien_f_lao_65b131cb.png"
  },
  {
    "id": "C289",
    "num": 289,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C289_xa_yeu_m_thieu_f528fca2.png"
  },
  {
    "id": "C290",
    "num": 290,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C290_xa_yeu_m_thanh_11d34ebf.png"
  },
  {
    "id": "C291",
    "num": 291,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C291_xa_yeu_m_trung_d93e7574.png"
  },
  {
    "id": "C292",
    "num": 292,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C292_xa_yeu_m_lao_e6ec5687.png"
  },
  {
    "id": "C293",
    "num": 293,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C293_xa_yeu_f_thieu_fade88dc.png"
  },
  {
    "id": "C294",
    "num": 294,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C294_xa_yeu_f_thanh_9f877fce.png"
  },
  {
    "id": "C295",
    "num": 295,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C295_xa_yeu_f_trung_22b0afba.png"
  },
  {
    "id": "C296",
    "num": 296,
    "realm": "yao",
    "classKey": "xa_yeu",
    "title": "Serpent Yao",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C296_xa_yeu_f_lao_b91d46a9.png"
  },
  {
    "id": "C297",
    "num": 297,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C297_ung_hac_yeu_m_thieu_48ba41fa.png"
  },
  {
    "id": "C298",
    "num": 298,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C298_ung_hac_yeu_m_thanh_e108ef0d.png"
  },
  {
    "id": "C299",
    "num": 299,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C299_ung_hac_yeu_m_trung_ff25759f.png"
  },
  {
    "id": "C300",
    "num": 300,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C300_ung_hac_yeu_m_lao_e0e3b1f0.png"
  },
  {
    "id": "C301",
    "num": 301,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C301_ung_hac_yeu_f_thieu_0d7d6171.png"
  },
  {
    "id": "C302",
    "num": 302,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C302_ung_hac_yeu_f_thanh_42e3460d.png"
  },
  {
    "id": "C303",
    "num": 303,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C303_ung_hac_yeu_f_trung_0e64ddef.png"
  },
  {
    "id": "C304",
    "num": 304,
    "realm": "yao",
    "classKey": "ung_hac_yeu",
    "title": "Hawk & Crane Yao",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C304_ung_hac_yeu_f_lao_a0b72ffb.png"
  },
  {
    "id": "C305",
    "num": 305,
    "realm": "yao",
    "classKey": "tho_yeu",
    "title": "Rabbit Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C305_tho_yeu_m_thieu_c672c59a.png"
  },
  {
    "id": "C306",
    "num": 306,
    "realm": "yao",
    "classKey": "tho_yeu",
    "title": "Rabbit Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C306_tho_yeu_m_thanh_ce035111.png"
  },
  {
    "id": "C307",
    "num": 307,
    "realm": "yao",
    "classKey": "tho_yeu",
    "title": "Rabbit Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C307_tho_yeu_m_trung_3985a732.png"
  },
  {
    "id": "C308",
    "num": 308,
    "realm": "yao",
    "classKey": "tho_yeu",
    "title": "Rabbit Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C308_tho_yeu_m_lao_20e5bd5b.png"
  },
  {
    "id": "C309",
    "num": 309,
    "realm": "yao",
    "classKey": "tho_yeu_lao",
    "title": "Rabbit Yao Elder",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C309_tho_yeu_lao_f_thieu_24641dda.png"
  },
  {
    "id": "C310",
    "num": 310,
    "realm": "yao",
    "classKey": "tho_yeu_lao",
    "title": "Rabbit Yao Elder",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C310_tho_yeu_lao_f_thanh_24a2f756.png"
  },
  {
    "id": "C311",
    "num": 311,
    "realm": "yao",
    "classKey": "tho_yeu_lao",
    "title": "Rabbit Yao Elder",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C311_tho_yeu_lao_f_trung_09a7b554.png"
  },
  {
    "id": "C312",
    "num": 312,
    "realm": "yao",
    "classKey": "tho_yeu_lao",
    "title": "Rabbit Yao Elder",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C312_tho_yeu_lao_f_lao_10cef356.png"
  },
  {
    "id": "C313",
    "num": 313,
    "realm": "yao",
    "classKey": "loc_yeu",
    "title": "Deer Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C313_loc_yeu_m_thieu_3afc10a7.png"
  },
  {
    "id": "C314",
    "num": 314,
    "realm": "yao",
    "classKey": "loc_yeu",
    "title": "Deer Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C314_loc_yeu_m_thanh_b12f04e5.png"
  },
  {
    "id": "C315",
    "num": 315,
    "realm": "yao",
    "classKey": "loc_yeu",
    "title": "Deer Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C315_loc_yeu_m_trung_74f10d61.png"
  },
  {
    "id": "C316",
    "num": 316,
    "realm": "yao",
    "classKey": "loc_yeu",
    "title": "Deer Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C316_loc_yeu_m_lao_02b73cd6.png"
  },
  {
    "id": "C317",
    "num": 317,
    "realm": "yao",
    "classKey": "mieu_yeu",
    "title": "Cat Yao",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C317_mieu_yeu_f_thieu_2d7d0ceb.png"
  },
  {
    "id": "C318",
    "num": 318,
    "realm": "yao",
    "classKey": "mieu_yeu",
    "title": "Cat Yao",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C318_mieu_yeu_f_thanh_a61d680a.png"
  },
  {
    "id": "C319",
    "num": 319,
    "realm": "yao",
    "classKey": "mieu_yeu",
    "title": "Cat Yao",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C319_mieu_yeu_f_trung_d91cf423.png"
  },
  {
    "id": "C320",
    "num": 320,
    "realm": "yao",
    "classKey": "mieu_yeu",
    "title": "Cat Yao",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C320_mieu_yeu_f_lao_0f775a01.png"
  },
  {
    "id": "C321",
    "num": 321,
    "realm": "yao",
    "classKey": "hung_yeu",
    "title": "Bear Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C321_hung_yeu_m_thieu_a40dc664.png"
  },
  {
    "id": "C322",
    "num": 322,
    "realm": "yao",
    "classKey": "hung_yeu",
    "title": "Bear Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C322_hung_yeu_m_thanh_e30f51c8.png"
  },
  {
    "id": "C323",
    "num": 323,
    "realm": "yao",
    "classKey": "hung_yeu",
    "title": "Bear Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C323_hung_yeu_m_trung_9b3cb970.png"
  },
  {
    "id": "C324",
    "num": 324,
    "realm": "yao",
    "classKey": "hung_yeu",
    "title": "Bear Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C324_hung_yeu_m_lao_6f4ea502.png"
  },
  {
    "id": "C325",
    "num": 325,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C325_nguu_yeu_m_thieu_7d785b40.png"
  },
  {
    "id": "C326",
    "num": 326,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C326_nguu_yeu_m_thanh_60b71574.png"
  },
  {
    "id": "C327",
    "num": 327,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C327_nguu_yeu_m_trung_2401cd18.png"
  },
  {
    "id": "C328",
    "num": 328,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C328_nguu_yeu_m_lao_a58b84c6.png"
  },
  {
    "id": "C329",
    "num": 329,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C329_nguu_yeu_f_thieu_2f93ce0f.png"
  },
  {
    "id": "C330",
    "num": 330,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C330_nguu_yeu_f_thanh_b5f2cd1f.png"
  },
  {
    "id": "C331",
    "num": 331,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C331_nguu_yeu_f_trung_f901bd76.png"
  },
  {
    "id": "C332",
    "num": 332,
    "realm": "yao",
    "classKey": "nguu_yeu",
    "title": "Ox Yao",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C332_nguu_yeu_f_lao_17dfa648.png"
  },
  {
    "id": "C333",
    "num": 333,
    "realm": "yao",
    "classKey": "vien_yeu",
    "title": "Ape Yao",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C333_vien_yeu_m_thieu_7c578579.png"
  },
  {
    "id": "C334",
    "num": 334,
    "realm": "yao",
    "classKey": "vien_yeu",
    "title": "Ape Yao",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C334_vien_yeu_m_thanh_3d628c7c.png"
  },
  {
    "id": "C335",
    "num": 335,
    "realm": "yao",
    "classKey": "vien_yeu",
    "title": "Ape Yao",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C335_vien_yeu_m_trung_849ee2c2.png"
  },
  {
    "id": "C336",
    "num": 336,
    "realm": "yao",
    "classKey": "vien_yeu",
    "title": "Ape Yao",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C336_vien_yeu_m_lao_69d01bde.png"
  },
  {
    "id": "C337",
    "num": 337,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C337_ma_tuong_m_thieu_d0de4e36.png"
  },
  {
    "id": "C338",
    "num": 338,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C338_ma_tuong_m_thanh_2a302255.png"
  },
  {
    "id": "C339",
    "num": 339,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C339_ma_tuong_m_trung_1632066f.png"
  },
  {
    "id": "C340",
    "num": 340,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C340_ma_tuong_m_lao_eadd58b0.png"
  },
  {
    "id": "C341",
    "num": 341,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C341_ma_tuong_f_thieu_3bc1a92c.png"
  },
  {
    "id": "C342",
    "num": 342,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C342_ma_tuong_f_thanh_958ea919.png"
  },
  {
    "id": "C343",
    "num": 343,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C343_ma_tuong_f_trung_b9e757a3.png"
  },
  {
    "id": "C344",
    "num": 344,
    "realm": "demon",
    "classKey": "ma_tuong",
    "title": "Demon General",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C344_ma_tuong_f_lao_2b405c98.png"
  },
  {
    "id": "C345",
    "num": 345,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C345_ma_dan_m_thieu_d5290996.png"
  },
  {
    "id": "C346",
    "num": 346,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C346_ma_dan_m_thanh_37b844b0.png"
  },
  {
    "id": "C347",
    "num": 347,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C347_ma_dan_m_trung_462c88ac.png"
  },
  {
    "id": "C348",
    "num": 348,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C348_ma_dan_m_lao_a5f7cf5b.png"
  },
  {
    "id": "C349",
    "num": 349,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C349_ma_dan_f_thieu_989a383c.png"
  },
  {
    "id": "C350",
    "num": 350,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C350_ma_dan_f_thanh_62543c68.png"
  },
  {
    "id": "C351",
    "num": 351,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C351_ma_dan_f_trung_49377486.png"
  },
  {
    "id": "C352",
    "num": 352,
    "realm": "demon",
    "classKey": "ma_dan",
    "title": "Demon Soldier",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C352_ma_dan_f_lao_c47658a9.png"
  },
  {
    "id": "C353",
    "num": 353,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C353_huyet_ma_m_thieu_213dd6ac.png"
  },
  {
    "id": "C354",
    "num": 354,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C354_huyet_ma_m_thanh_cd87abaf.png"
  },
  {
    "id": "C355",
    "num": 355,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C355_huyet_ma_m_trung_9f8beef1.png"
  },
  {
    "id": "C356",
    "num": 356,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C356_huyet_ma_m_lao_2efa5196.png"
  },
  {
    "id": "C357",
    "num": 357,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C357_huyet_ma_f_thieu_3a5c9c4e.png"
  },
  {
    "id": "C358",
    "num": 358,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C358_huyet_ma_f_thanh_40024645.png"
  },
  {
    "id": "C359",
    "num": 359,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C359_huyet_ma_f_trung_c865b742.png"
  },
  {
    "id": "C360",
    "num": 360,
    "realm": "demon",
    "classKey": "huyet_ma",
    "title": "Blood Demon",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C360_huyet_ma_f_lao_ab360dd0.png"
  },
  {
    "id": "C361",
    "num": 361,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C361_anh_ma_m_thieu_f4f8749d.png"
  },
  {
    "id": "C362",
    "num": 362,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C362_anh_ma_m_thanh_4c32aea8.png"
  },
  {
    "id": "C363",
    "num": 363,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C363_anh_ma_m_trung_339f0dbc.png"
  },
  {
    "id": "C364",
    "num": 364,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C364_anh_ma_m_lao_71ae34b6.png"
  },
  {
    "id": "C365",
    "num": 365,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C365_anh_ma_f_thieu_5fcdb1cb.png"
  },
  {
    "id": "C366",
    "num": 366,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C366_anh_ma_f_thanh_e7b1f466.png"
  },
  {
    "id": "C367",
    "num": 367,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C367_anh_ma_f_trung_d58fa1d8.png"
  },
  {
    "id": "C368",
    "num": 368,
    "realm": "demon",
    "classKey": "anh_ma",
    "title": "Shadow Demon",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C368_anh_ma_f_lao_120ff7ec.png"
  },
  {
    "id": "C369",
    "num": 369,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C369_co_su_m_thieu_f7ddaf57.png"
  },
  {
    "id": "C370",
    "num": 370,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C370_co_su_m_thanh_66fc1974.png"
  },
  {
    "id": "C371",
    "num": 371,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C371_co_su_m_trung_3817f6a9.png"
  },
  {
    "id": "C372",
    "num": 372,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C372_co_su_m_lao_638de29b.png"
  },
  {
    "id": "C373",
    "num": 373,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C373_co_su_f_thieu_c3f6b88d.png"
  },
  {
    "id": "C374",
    "num": 374,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C374_co_su_f_thanh_52fa93ea.png"
  },
  {
    "id": "C375",
    "num": 375,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C375_co_su_f_trung_97697f05.png"
  },
  {
    "id": "C376",
    "num": 376,
    "realm": "demon",
    "classKey": "co_su",
    "title": "Gu Insect Master",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C376_co_su_f_lao_b83d7b2f.png"
  },
  {
    "id": "C377",
    "num": 377,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C377_khoi_loi_su_m_thieu_82572a83.png"
  },
  {
    "id": "C378",
    "num": 378,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C378_khoi_loi_su_m_thanh_a0ea81ea.png"
  },
  {
    "id": "C379",
    "num": 379,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C379_khoi_loi_su_m_trung_bd26fe18.png"
  },
  {
    "id": "C380",
    "num": 380,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C380_khoi_loi_su_m_lao_db43cba6.png"
  },
  {
    "id": "C381",
    "num": 381,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C381_khoi_loi_su_f_thieu_78dee755.png"
  },
  {
    "id": "C382",
    "num": 382,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C382_khoi_loi_su_f_thanh_dd7715f1.png"
  },
  {
    "id": "C383",
    "num": 383,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C383_khoi_loi_su_f_trung_a7d38b86.png"
  },
  {
    "id": "C384",
    "num": 384,
    "realm": "demon",
    "classKey": "khoi_loi_su",
    "title": "Puppeteer",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C384_khoi_loi_su_f_lao_f284d11c.png"
  },
  {
    "id": "C385",
    "num": 385,
    "realm": "dragon",
    "classKey": "thanh_long_toc",
    "title": "Azure Dragon-Kin",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C385_thanh_long_toc_m_thieu_bbd0f4a0.png"
  },
  {
    "id": "C386",
    "num": 386,
    "realm": "dragon",
    "classKey": "thanh_long_toc",
    "title": "Azure Dragon-Kin",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C386_thanh_long_toc_m_thanh_01816cb3.png"
  },
  {
    "id": "C387",
    "num": 387,
    "realm": "dragon",
    "classKey": "thanh_long_toc",
    "title": "Azure Dragon-Kin",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C387_thanh_long_toc_m_trung_83dedce9.png"
  },
  {
    "id": "C388",
    "num": 388,
    "realm": "dragon",
    "classKey": "thanh_long_toc",
    "title": "Azure Dragon-Kin",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C388_thanh_long_toc_m_lao_9a177ca0.png"
  },
  {
    "id": "C389",
    "num": 389,
    "realm": "dragon",
    "classKey": "long_nu",
    "title": "Dragon Maiden",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C389_long_nu_f_thieu_377c10fd.png"
  },
  {
    "id": "C390",
    "num": 390,
    "realm": "dragon",
    "classKey": "long_nu",
    "title": "Dragon Maiden",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C390_long_nu_f_thanh_b296e273.png"
  },
  {
    "id": "C391",
    "num": 391,
    "realm": "dragon",
    "classKey": "long_nu",
    "title": "Dragon Maiden",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C391_long_nu_f_trung_bc99d1ad.png"
  },
  {
    "id": "C392",
    "num": 392,
    "realm": "dragon",
    "classKey": "long_nu",
    "title": "Dragon Maiden",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C392_long_nu_f_lao_5804b134.png"
  },
  {
    "id": "C393",
    "num": 393,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C393_hoa_bang_long_m_thieu_ecf8695a.png"
  },
  {
    "id": "C394",
    "num": 394,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C394_hoa_bang_long_m_thanh_5a1e0eee.png"
  },
  {
    "id": "C395",
    "num": 395,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C395_hoa_bang_long_m_trung_8a2da9b8.png"
  },
  {
    "id": "C396",
    "num": 396,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C396_hoa_bang_long_m_lao_c52e875a.png"
  },
  {
    "id": "C397",
    "num": 397,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C397_hoa_bang_long_f_thieu_90f4d284.png"
  },
  {
    "id": "C398",
    "num": 398,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C398_hoa_bang_long_f_thanh_ac2bcf71.png"
  },
  {
    "id": "C399",
    "num": 399,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C399_hoa_bang_long_f_trung_b625f054.png"
  },
  {
    "id": "C400",
    "num": 400,
    "realm": "dragon",
    "classKey": "hoa_bang_long",
    "title": "Fire & Frost Dragon",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C400_hoa_bang_long_f_lao_f7f53687.png"
  },
  {
    "id": "C401",
    "num": 401,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C401_giao_nhan_m_thieu_e016cd30.png"
  },
  {
    "id": "C402",
    "num": 402,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C402_giao_nhan_m_thanh_4593c91a.png"
  },
  {
    "id": "C403",
    "num": 403,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C403_giao_nhan_m_trung_bb0bb875.png"
  },
  {
    "id": "C404",
    "num": 404,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C404_giao_nhan_m_lao_3488274f.png"
  },
  {
    "id": "C405",
    "num": 405,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C405_giao_nhan_f_thieu_4f60f2a9.png"
  },
  {
    "id": "C406",
    "num": 406,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C406_giao_nhan_f_thanh_7b4178d3.png"
  },
  {
    "id": "C407",
    "num": 407,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C407_giao_nhan_f_trung_934b05e2.png"
  },
  {
    "id": "C408",
    "num": 408,
    "realm": "dragon",
    "classKey": "giao_nhan",
    "title": "Jiaoren Merfolk",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C408_giao_nhan_f_lao_957cb09d.png"
  },
  {
    "id": "C409",
    "num": 409,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C409_hai_toc_ve_m_thieu_d7059f7d.png"
  },
  {
    "id": "C410",
    "num": 410,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C410_hai_toc_ve_m_thanh_3219b4a2.png"
  },
  {
    "id": "C411",
    "num": 411,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C411_hai_toc_ve_m_trung_bd5003bf.png"
  },
  {
    "id": "C412",
    "num": 412,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C412_hai_toc_ve_m_lao_5d03553b.png"
  },
  {
    "id": "C413",
    "num": 413,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C413_hai_toc_ve_f_thieu_8fb3a0be.png"
  },
  {
    "id": "C414",
    "num": 414,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C414_hai_toc_ve_f_thanh_070c4afe.png"
  },
  {
    "id": "C415",
    "num": 415,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C415_hai_toc_ve_f_trung_957edfe1.png"
  },
  {
    "id": "C416",
    "num": 416,
    "realm": "dragon",
    "classKey": "hai_toc_ve",
    "title": "Ocean Guard",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C416_hai_toc_ve_f_lao_b8199492.png"
  },
  {
    "id": "C417",
    "num": 417,
    "realm": "celestial",
    "classKey": "tien_quan",
    "title": "Celestial Immortal",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C417_tien_quan_m_thieu_f0a57a0d.png"
  },
  {
    "id": "C418",
    "num": 418,
    "realm": "celestial",
    "classKey": "tien_quan",
    "title": "Celestial Immortal",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C418_tien_quan_m_thanh_eadbbda3.png"
  },
  {
    "id": "C419",
    "num": 419,
    "realm": "celestial",
    "classKey": "tien_quan",
    "title": "Celestial Immortal",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C419_tien_quan_m_trung_a5d3c5d6.png"
  },
  {
    "id": "C420",
    "num": 420,
    "realm": "celestial",
    "classKey": "tien_quan",
    "title": "Celestial Immortal",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C420_tien_quan_m_lao_ec3b5293.png"
  },
  {
    "id": "C421",
    "num": 421,
    "realm": "celestial",
    "classKey": "tien_nu",
    "title": "Celestial Maiden",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C421_tien_nu_f_thieu_142902a4.png"
  },
  {
    "id": "C422",
    "num": 422,
    "realm": "celestial",
    "classKey": "tien_nu",
    "title": "Celestial Maiden",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C422_tien_nu_f_thanh_c4de2619.png"
  },
  {
    "id": "C423",
    "num": 423,
    "realm": "celestial",
    "classKey": "tien_nu",
    "title": "Celestial Maiden",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C423_tien_nu_f_trung_4fae5113.png"
  },
  {
    "id": "C424",
    "num": 424,
    "realm": "celestial",
    "classKey": "tien_nu",
    "title": "Celestial Maiden",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C424_tien_nu_f_lao_c0899e89.png"
  },
  {
    "id": "C425",
    "num": 425,
    "realm": "celestial",
    "classKey": "thien_tuong",
    "title": "Heavenly General",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C425_thien_tuong_m_thieu_6670cf9e.png"
  },
  {
    "id": "C426",
    "num": 426,
    "realm": "celestial",
    "classKey": "thien_tuong",
    "title": "Heavenly General",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C426_thien_tuong_m_thanh_50d61f2b.png"
  },
  {
    "id": "C427",
    "num": 427,
    "realm": "celestial",
    "classKey": "thien_tuong",
    "title": "Heavenly General",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C427_thien_tuong_m_trung_6af42c52.png"
  },
  {
    "id": "C428",
    "num": 428,
    "realm": "celestial",
    "classKey": "thien_tuong",
    "title": "Heavenly General",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C428_thien_tuong_m_lao_f020aea6.png"
  },
  {
    "id": "C429",
    "num": 429,
    "realm": "celestial",
    "classKey": "thien_nu_tuong",
    "title": "Heavenly Valkyrie",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C429_thien_nu_tuong_f_thieu_a4cc5b26.png"
  },
  {
    "id": "C430",
    "num": 430,
    "realm": "celestial",
    "classKey": "thien_nu_tuong",
    "title": "Heavenly Valkyrie",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C430_thien_nu_tuong_f_thanh_50a2ee41.png"
  },
  {
    "id": "C431",
    "num": 431,
    "realm": "celestial",
    "classKey": "thien_nu_tuong",
    "title": "Heavenly Valkyrie",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C431_thien_nu_tuong_f_trung_8cb0e817.png"
  },
  {
    "id": "C432",
    "num": 432,
    "realm": "celestial",
    "classKey": "thien_nu_tuong",
    "title": "Heavenly Valkyrie",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C432_thien_nu_tuong_f_lao_3cbdd6cd.png"
  },
  {
    "id": "C433",
    "num": 433,
    "realm": "celestial",
    "classKey": "tinh_than",
    "title": "Star Deity",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C433_tinh_than_m_thieu_3bea73f2.png"
  },
  {
    "id": "C434",
    "num": 434,
    "realm": "celestial",
    "classKey": "tinh_than",
    "title": "Star Deity",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C434_tinh_than_m_thanh_81d16c33.png"
  },
  {
    "id": "C435",
    "num": 435,
    "realm": "celestial",
    "classKey": "tinh_than",
    "title": "Star Deity",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C435_tinh_than_m_trung_ccb04e46.png"
  },
  {
    "id": "C436",
    "num": 436,
    "realm": "celestial",
    "classKey": "tinh_than",
    "title": "Star Deity",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C436_tinh_than_m_lao_75a51497.png"
  },
  {
    "id": "C437",
    "num": 437,
    "realm": "celestial",
    "classKey": "nguyet_than",
    "title": "Moon Goddess",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C437_nguyet_than_f_thieu_58883cea.png"
  },
  {
    "id": "C438",
    "num": 438,
    "realm": "celestial",
    "classKey": "nguyet_than",
    "title": "Moon Goddess",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C438_nguyet_than_f_thanh_babfee3b.png"
  },
  {
    "id": "C439",
    "num": 439,
    "realm": "celestial",
    "classKey": "nguyet_than",
    "title": "Moon Goddess",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C439_nguyet_than_f_trung_31691e63.png"
  },
  {
    "id": "C440",
    "num": 440,
    "realm": "celestial",
    "classKey": "nguyet_than",
    "title": "Moon Goddess",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C440_nguyet_than_f_lao_db446722.png"
  },
  {
    "id": "C441",
    "num": 441,
    "realm": "celestial",
    "classKey": "co_than",
    "title": "Primordial God",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C441_co_than_m_thieu_5578127d.png"
  },
  {
    "id": "C442",
    "num": 442,
    "realm": "celestial",
    "classKey": "co_than",
    "title": "Primordial God",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C442_co_than_m_thanh_5482bf60.png"
  },
  {
    "id": "C443",
    "num": 443,
    "realm": "celestial",
    "classKey": "co_than",
    "title": "Primordial God",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C443_co_than_m_trung_c1514d54.png"
  },
  {
    "id": "C444",
    "num": 444,
    "realm": "celestial",
    "classKey": "co_than",
    "title": "Primordial God",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C444_co_than_m_lao_df177fb7.png"
  },
  {
    "id": "C445",
    "num": 445,
    "realm": "celestial",
    "classKey": "co_nu_than",
    "title": "Primordial Goddess",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C445_co_nu_than_f_thieu_354f38ec.png"
  },
  {
    "id": "C446",
    "num": 446,
    "realm": "celestial",
    "classKey": "co_nu_than",
    "title": "Primordial Goddess",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C446_co_nu_than_f_thanh_5d1d2e01.png"
  },
  {
    "id": "C447",
    "num": 447,
    "realm": "celestial",
    "classKey": "co_nu_than",
    "title": "Primordial Goddess",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C447_co_nu_than_f_trung_fc5ee72d.png"
  },
  {
    "id": "C448",
    "num": 448,
    "realm": "celestial",
    "classKey": "co_nu_than",
    "title": "Primordial Goddess",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C448_co_nu_than_f_lao_c101bc36.png"
  },
  {
    "id": "C449",
    "num": 449,
    "realm": "underworld",
    "classKey": "am_sai",
    "title": "Nether Envoy",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C449_am_sai_m_thieu_f88a6024.png"
  },
  {
    "id": "C450",
    "num": 450,
    "realm": "underworld",
    "classKey": "am_sai",
    "title": "Nether Envoy",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C450_am_sai_m_thanh_3640d1d5.png"
  },
  {
    "id": "C451",
    "num": 451,
    "realm": "underworld",
    "classKey": "am_sai",
    "title": "Nether Envoy",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C451_am_sai_m_trung_d6262d46.png"
  },
  {
    "id": "C452",
    "num": 452,
    "realm": "underworld",
    "classKey": "am_sai",
    "title": "Nether Envoy",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C452_am_sai_m_lao_9d26c50b.png"
  },
  {
    "id": "C453",
    "num": 453,
    "realm": "underworld",
    "classKey": "phan_quan",
    "title": "Hell Judge",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C453_phan_quan_m_thieu_31f1a103.png"
  },
  {
    "id": "C454",
    "num": 454,
    "realm": "underworld",
    "classKey": "phan_quan",
    "title": "Hell Judge",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C454_phan_quan_m_thanh_03bea023.png"
  },
  {
    "id": "C455",
    "num": 455,
    "realm": "underworld",
    "classKey": "phan_quan",
    "title": "Hell Judge",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C455_phan_quan_m_trung_94e2e467.png"
  },
  {
    "id": "C456",
    "num": 456,
    "realm": "underworld",
    "classKey": "phan_quan",
    "title": "Hell Judge",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C456_phan_quan_m_lao_af73b1b0.png"
  },
  {
    "id": "C457",
    "num": 457,
    "realm": "underworld",
    "classKey": "nu_am_sai",
    "title": "Nether Maiden",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C457_nu_am_sai_f_thieu_13716c2c.png"
  },
  {
    "id": "C458",
    "num": 458,
    "realm": "underworld",
    "classKey": "nu_am_sai",
    "title": "Nether Maiden",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C458_nu_am_sai_f_thanh_9fd40f73.png"
  },
  {
    "id": "C459",
    "num": 459,
    "realm": "underworld",
    "classKey": "nu_am_sai",
    "title": "Nether Maiden",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C459_nu_am_sai_f_trung_a27f2f2b.png"
  },
  {
    "id": "C460",
    "num": 460,
    "realm": "underworld",
    "classKey": "nu_am_sai",
    "title": "Nether Maiden",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C460_nu_am_sai_f_lao_32bf3d16.png"
  },
  {
    "id": "C461",
    "num": 461,
    "realm": "underworld",
    "classKey": "quy_vuong",
    "title": "Ghost King",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C461_quy_vuong_m_thieu_f5eb1fb4.png"
  },
  {
    "id": "C462",
    "num": 462,
    "realm": "underworld",
    "classKey": "quy_vuong",
    "title": "Ghost King",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C462_quy_vuong_m_thanh_d3d22c73.png"
  },
  {
    "id": "C463",
    "num": 463,
    "realm": "underworld",
    "classKey": "quy_vuong",
    "title": "Ghost King",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C463_quy_vuong_m_trung_03f136f0.png"
  },
  {
    "id": "C464",
    "num": 464,
    "realm": "underworld",
    "classKey": "quy_vuong",
    "title": "Ghost King",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C464_quy_vuong_m_lao_f2b793b4.png"
  },
  {
    "id": "C465",
    "num": 465,
    "realm": "underworld",
    "classKey": "quy_tu",
    "title": "Ghost Cultivator",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C465_quy_tu_m_thieu_ae78880a.png"
  },
  {
    "id": "C466",
    "num": 466,
    "realm": "underworld",
    "classKey": "quy_tu",
    "title": "Ghost Cultivator",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C466_quy_tu_m_thanh_957d3873.png"
  },
  {
    "id": "C467",
    "num": 467,
    "realm": "underworld",
    "classKey": "quy_tu",
    "title": "Ghost Cultivator",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C467_quy_tu_m_trung_9e4e746d.png"
  },
  {
    "id": "C468",
    "num": 468,
    "realm": "underworld",
    "classKey": "quy_tu",
    "title": "Ghost Cultivator",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C468_quy_tu_m_lao_eed2898e.png"
  },
  {
    "id": "C469",
    "num": 469,
    "realm": "underworld",
    "classKey": "nu_quy",
    "title": "Ghost Maiden",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C469_nu_quy_f_thieu_8694a558.png"
  },
  {
    "id": "C470",
    "num": 470,
    "realm": "underworld",
    "classKey": "nu_quy",
    "title": "Ghost Maiden",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C470_nu_quy_f_thanh_4c3bf12a.png"
  },
  {
    "id": "C471",
    "num": 471,
    "realm": "underworld",
    "classKey": "nu_quy",
    "title": "Ghost Maiden",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C471_nu_quy_f_trung_d8ab229a.png"
  },
  {
    "id": "C472",
    "num": 472,
    "realm": "underworld",
    "classKey": "nu_quy",
    "title": "Ghost Maiden",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C472_nu_quy_f_lao_6fb16c31.png"
  },
  {
    "id": "C473",
    "num": 473,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C473_cuong_thi_m_thieu_d16d43d8.png"
  },
  {
    "id": "C474",
    "num": 474,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C474_cuong_thi_m_thanh_aa4e6bdc.png"
  },
  {
    "id": "C475",
    "num": 475,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C475_cuong_thi_m_trung_334e83bc.png"
  },
  {
    "id": "C476",
    "num": 476,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C476_cuong_thi_m_lao_319f228f.png"
  },
  {
    "id": "C477",
    "num": 477,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C477_cuong_thi_f_thieu_773a1919.png"
  },
  {
    "id": "C478",
    "num": 478,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C478_cuong_thi_f_thanh_236a93b1.png"
  },
  {
    "id": "C479",
    "num": 479,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C479_cuong_thi_f_trung_15b388e7.png"
  },
  {
    "id": "C480",
    "num": 480,
    "realm": "underworld",
    "classKey": "cuong_thi",
    "title": "Jiangshi",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C480_cuong_thi_f_lao_13435034.png"
  },
  {
    "id": "C481",
    "num": 481,
    "realm": "flora",
    "classKey": "moc_linh",
    "title": "Wood Spirit",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C481_moc_linh_m_thieu_be99f03f.png"
  },
  {
    "id": "C482",
    "num": 482,
    "realm": "flora",
    "classKey": "moc_linh",
    "title": "Wood Spirit",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C482_moc_linh_m_thanh_e273e5bc.png"
  },
  {
    "id": "C483",
    "num": 483,
    "realm": "flora",
    "classKey": "moc_linh",
    "title": "Wood Spirit",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C483_moc_linh_m_trung_7a6f1778.png"
  },
  {
    "id": "C484",
    "num": 484,
    "realm": "flora",
    "classKey": "moc_linh",
    "title": "Wood Spirit",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C484_moc_linh_m_lao_d27db37d.png"
  },
  {
    "id": "C485",
    "num": 485,
    "realm": "flora",
    "classKey": "hoa_tinh",
    "title": "Flower Spirit",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C485_hoa_tinh_f_thieu_b335bc39.png"
  },
  {
    "id": "C486",
    "num": 486,
    "realm": "flora",
    "classKey": "hoa_tinh",
    "title": "Flower Spirit",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C486_hoa_tinh_f_thanh_e2f4a402.png"
  },
  {
    "id": "C487",
    "num": 487,
    "realm": "flora",
    "classKey": "hoa_tinh",
    "title": "Flower Spirit",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C487_hoa_tinh_f_trung_f3b85540.png"
  },
  {
    "id": "C488",
    "num": 488,
    "realm": "flora",
    "classKey": "hoa_tinh",
    "title": "Flower Spirit",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C488_hoa_tinh_f_lao_27b326ef.png"
  },
  {
    "id": "C489",
    "num": 489,
    "realm": "flora",
    "classKey": "nam_sam_tinh",
    "title": "Ginseng Spirit",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C489_nam_sam_tinh_m_thieu_d9905b91.png"
  },
  {
    "id": "C490",
    "num": 490,
    "realm": "flora",
    "classKey": "nam_sam_tinh",
    "title": "Ginseng Spirit",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C490_nam_sam_tinh_m_thanh_631d468e.png"
  },
  {
    "id": "C491",
    "num": 491,
    "realm": "flora",
    "classKey": "nam_sam_tinh",
    "title": "Ginseng Spirit",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C491_nam_sam_tinh_m_trung_efe31f09.png"
  },
  {
    "id": "C492",
    "num": 492,
    "realm": "flora",
    "classKey": "nam_sam_tinh",
    "title": "Ginseng Spirit",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C492_nam_sam_tinh_m_lao_ecb5df4c.png"
  },
  {
    "id": "C493",
    "num": 493,
    "realm": "flora",
    "classKey": "thao_moc_nu",
    "title": "Herb Maiden",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C493_thao_moc_nu_f_thieu_e41a9758.png"
  },
  {
    "id": "C494",
    "num": 494,
    "realm": "flora",
    "classKey": "thao_moc_nu",
    "title": "Herb Maiden",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C494_thao_moc_nu_f_thanh_0105831d.png"
  },
  {
    "id": "C495",
    "num": 495,
    "realm": "flora",
    "classKey": "thao_moc_nu",
    "title": "Herb Maiden",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C495_thao_moc_nu_f_trung_4e3ba2aa.png"
  },
  {
    "id": "C496",
    "num": 496,
    "realm": "flora",
    "classKey": "thao_moc_nu",
    "title": "Herb Maiden",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C496_thao_moc_nu_f_lao_4e8ff4bb.png"
  },
  {
    "id": "C497",
    "num": 497,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C497_tay_vuc_m_thieu_cfbcb910.png"
  },
  {
    "id": "C498",
    "num": 498,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C498_tay_vuc_m_thanh_932d019d.png"
  },
  {
    "id": "C499",
    "num": 499,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C499_tay_vuc_m_trung_75d4c2d5.png"
  },
  {
    "id": "C500",
    "num": 500,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C500_tay_vuc_m_lao_cb1639d5.png"
  },
  {
    "id": "C501",
    "num": 501,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C501_tay_vuc_f_thieu_abb40336.png"
  },
  {
    "id": "C502",
    "num": 502,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C502_tay_vuc_f_thanh_888da1fc.png"
  },
  {
    "id": "C503",
    "num": 503,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C503_tay_vuc_f_trung_fc1a01f4.png"
  },
  {
    "id": "C504",
    "num": 504,
    "realm": "flora",
    "classKey": "tay_vuc",
    "title": "Western Desert",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C504_tay_vuc_f_lao_3117c1ed.png"
  },
  {
    "id": "C505",
    "num": 505,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Male",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C505_bang_nguyen_m_thieu_11391569.png"
  },
  {
    "id": "C506",
    "num": 506,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Male",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C506_bang_nguyen_m_thanh_2ddf387d.png"
  },
  {
    "id": "C507",
    "num": 507,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Male",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C507_bang_nguyen_m_trung_a25f9a38.png"
  },
  {
    "id": "C508",
    "num": 508,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Male",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C508_bang_nguyen_m_lao_0a887223.png"
  },
  {
    "id": "C509",
    "num": 509,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Female",
    "ageTier": "Youth",
    "src": "/assets/aistudio/C509_bang_nguyen_f_thieu_9bd57c7e.png"
  },
  {
    "id": "C510",
    "num": 510,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Female",
    "ageTier": "Young Adult",
    "src": "/assets/aistudio/C510_bang_nguyen_f_thanh_9c30bc85.png"
  },
  {
    "id": "C511",
    "num": 511,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Female",
    "ageTier": "Middle-Aged",
    "src": "/assets/aistudio/C511_bang_nguyen_f_trung_d683dc5d.png"
  },
  {
    "id": "C512",
    "num": 512,
    "realm": "flora",
    "classKey": "bang_nguyen",
    "title": "Ice-Plains Tribe",
    "gender": "Female",
    "ageTier": "Elder",
    "src": "/assets/aistudio/C512_bang_nguyen_f_lao_1d634bce.png"
  }
];

export interface PlayerProtagonist extends XianxiaCharacter {
  name: string;
  epithet: string;
  weapon: string;
  signatureSkill: string;
  description: string;
  actionSheetSrc: string;
}

export const PLAYER_CHARACTERS: PlayerProtagonist[] = [
  {
    id: 'P001',
    num: 0,
    realm: 'cultivator',
    classKey: 'azure_hero',
    title: 'Lin Qingxuan',
    name: 'Lin Qingxuan',
    epithet: 'Azure Sword Heir (Male Player)',
    weapon: 'Azure Dragon Spirit Jian',
    signatureSkill: 'Azure Sword Qi',
    description:
      'Protagonist of the Azure Cloud Sword Sect. Clad in deep indigo-azure and celadon cloud-trimmed robes with a silver-jade hair crown and dragon-guard Jian.',
    gender: 'Male',
    ageTier: 'Young Adult',
    src: '/src/assets/images/player_male_azure_hero_1796401770335.jpg',
    actionSheetSrc: '/src/assets/images/hero_male_actions_matched_1796403653704.jpg',
  },
  {
    id: 'P002',
    num: 0,
    realm: 'cultivator',
    classKey: 'azure_heroine',
    title: 'Su Lanqing',
    name: 'Su Lanqing',
    epithet: 'Azure Lotus Swordmaiden (Female Player)',
    weapon: 'Azure Lotus Spirit Jian',
    signatureSkill: 'Lotus Sword Qi',
    description:
      'Heroine of the Azure Cloud Sword Sect. Clad in ivory-celadon and azure-teal split-hem martial robes with a cyan jade lotus hairpin and lotus-guard Jian.',
    gender: 'Female',
    ageTier: 'Young Adult',
    src: '/src/assets/images/player_female_azure_heroine_1796401772407.jpg',
    actionSheetSrc: '/src/assets/images/hero_female_actions_matched_1796403652814.jpg',
  },
];

export const FEATURED_HERO_IDS = [
  'P001', // Male Player Protagonist
  'P002', // Female Player Protagonist
  'C018', // Azure Cloud Sword (Male Young Adult)
  'C022', // Azure Cloud Sword (Female Young Adult)
  'C001', // Sword Disciple (Male Youth)
  'C026', // Snow Peak Sword (Male Young Adult)
  'C386', // Azure Dragon-Kin (Male Young Adult)
  'C390', // Dragon Maiden (Female Young Adult)
] as const;

export const FOREST_ENEMY_PAIRS: { lead: string; companion: string; label: string }[] = [
  { lead: 'C282', companion: 'C266', label: 'Tiger Yao Warrior & Fox Yao' },
  { lead: 'C274', companion: 'C481', label: 'Wolf Yao & Wood Spirit' },
  { lead: 'C290', companion: 'C486', label: 'Serpent Yao & Flower Spirit' },
];

export const DUNGEON_ENEMY_PAIRS: { lead: string; companion: string; label: string }[] = [
  { lead: 'C338', companion: 'C362', label: 'Abyssal Demon General & Shadow Demon' },
  { lead: 'C354', companion: 'C474', label: 'Blood Demon & Crypt Jiangshi' },
  { lead: 'C462', companion: 'C450', label: 'Ghost King & Nether Envoy' },
];

export function isPlayerProtagonist(char: XianxiaCharacter): char is PlayerProtagonist {
  return char.id === 'P001' || char.id === 'P002';
}

export function getCharacterById(id: string): XianxiaCharacter {
  return (
    PLAYER_CHARACTERS.find((c) => c.id === id) ??
    XIANXIA_CHARACTERS.find((c) => c.id === id) ??
    PLAYER_CHARACTERS[0]
  );
}

