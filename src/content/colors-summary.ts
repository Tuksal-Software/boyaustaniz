// Bu dosya scripts/build-colors.mjs tarafından üretilir. Elle düzenlemeyin.
export type PaletteFamilySummary = { name: string; count: number; key: string; samples: string[] };
export type PaletteSetId = "filli-ic" | "filli-dis" | "permolit-ic" | "permolit-dis" | "ral-klasik";
export type PaletteSummary = { id: PaletteSetId; brand: string; scope: string; total: number; families: PaletteFamilySummary[] };

export const paletteSummaries: PaletteSummary[] = [
  {
    "id": "filli-ic",
    "brand": "Filli Boya",
    "scope": "İç cephe",
    "total": 1284,
    "families": [
      {
        "name": "Beyaz",
        "count": 23,
        "key": "EEEEEC",
        "samples": [
          "FBFAF5",
          "F7F7F2",
          "F6F5EF",
          "F0F1EA",
          "EFEEE6",
          "EEEDEB",
          "EBEAE5"
        ]
      },
      {
        "name": "Gri",
        "count": 24,
        "key": "A9ADAE",
        "samples": [
          "EEF2F3",
          "DDE0DF",
          "C8C6C2",
          "B9BFC2",
          "A1A6A7",
          "777B7C",
          "4C5155"
        ]
      },
      {
        "name": "Bej",
        "count": 40,
        "key": "E5DCD6",
        "samples": [
          "F8F8F5",
          "E4EEF4",
          "EDE8E2",
          "E0E3E6",
          "E9DBC7",
          "E0D4C9",
          "CAB6AA"
        ]
      },
      {
        "name": "Kahverengi",
        "count": 206,
        "key": "C3A68D",
        "samples": [
          "FDF1DC",
          "EADDD5",
          "D6CEC4",
          "CFB382",
          "C69B88",
          "A67B63",
          "5A544E"
        ]
      },
      {
        "name": "Sarı",
        "count": 105,
        "key": "FFDF81",
        "samples": [
          "FFFBDB",
          "FFF8C9",
          "FFF1C8",
          "FFEC93",
          "FFDE6A",
          "FFC012",
          "B78A52"
        ]
      },
      {
        "name": "Turuncu",
        "count": 100,
        "key": "FFD4AB",
        "samples": [
          "FFFAE6",
          "FFF0DB",
          "F6EDDB",
          "FFE2B9",
          "E2D8C8",
          "FFAA4D",
          "9D5F40"
        ]
      },
      {
        "name": "Kırmızı",
        "count": 157,
        "key": "FF8B7B",
        "samples": [
          "FFEEEB",
          "FFDCE1",
          "F7CCCC",
          "FFA4BD",
          "F87F9D",
          "E06172",
          "864954"
        ]
      },
      {
        "name": "Pembe",
        "count": 46,
        "key": "E496B9",
        "samples": [
          "FEE0E8",
          "F6DBE7",
          "F0C8E0",
          "EFADB6",
          "D79ABA",
          "A65C7C",
          "834456"
        ]
      },
      {
        "name": "Mor",
        "count": 185,
        "key": "9F9AA2",
        "samples": [
          "FBEEF5",
          "E4DEE9",
          "E3CAD9",
          "CCA5DE",
          "967EBD",
          "675F74",
          "383555"
        ]
      },
      {
        "name": "Mavi",
        "count": 202,
        "key": "5CA1D6",
        "samples": [
          "E4F4F8",
          "D7E5E5",
          "ABDDF2",
          "A8BDD6",
          "6897C6",
          "006FBA",
          "31405D"
        ]
      },
      {
        "name": "Yeşil",
        "count": 196,
        "key": "D2CEB7",
        "samples": [
          "FDFBE8",
          "E2F7E2",
          "DBEFBE",
          "C6E77B",
          "9BD263",
          "97AF76",
          "585B48"
        ]
      }
    ]
  },
  {
    "id": "filli-dis",
    "brand": "Filli Boya",
    "scope": "Dış cephe",
    "total": 522,
    "families": [
      {
        "name": "Beyaz",
        "count": 5,
        "key": "EAE7DC",
        "samples": [
          "F5F0E5",
          "F3F0E7",
          "F0EDE7",
          "EAE7DC",
          "D6D6D2"
        ]
      },
      {
        "name": "Gri",
        "count": 48,
        "key": "757370",
        "samples": [
          "EFEDE7",
          "CDCCC8",
          "BDB9B8",
          "90959B",
          "71736C",
          "5F584D",
          "3A2913"
        ]
      },
      {
        "name": "Bej",
        "count": 56,
        "key": "E1DCB9",
        "samples": [
          "F6FFDC",
          "E9F5C5",
          "F5EAB2",
          "EBE1AF",
          "F5D18F",
          "C9CE83",
          "9F8E55"
        ]
      },
      {
        "name": "Kahverengi",
        "count": 134,
        "key": "886F50",
        "samples": [
          "ECE2CD",
          "C9BBB5",
          "BBA08B",
          "8F8236",
          "A95C19",
          "745523",
          "3B2C0E"
        ]
      },
      {
        "name": "Sarı",
        "count": 51,
        "key": "E1C188",
        "samples": [
          "FFFAC3",
          "F3E7CC",
          "F5DE6B",
          "EAD2A2",
          "E8BE65",
          "CFA56E",
          "B7754B"
        ]
      },
      {
        "name": "Turuncu",
        "count": 17,
        "key": "F28248",
        "samples": [
          "F4E2B1",
          "EACE89",
          "FDAF7C",
          "DCAA8D",
          "CD912E",
          "C88263",
          "BA7250"
        ]
      },
      {
        "name": "Kırmızı",
        "count": 72,
        "key": "DE5E48",
        "samples": [
          "F3E2DE",
          "F5CDA1",
          "E5B8AA",
          "E98072",
          "CE5554",
          "A4521F",
          "7B2901"
        ]
      },
      {
        "name": "Mor",
        "count": 24,
        "key": "B7AAA5",
        "samples": [
          "E6DDE4",
          "E0D0C6",
          "D7BEC1",
          "C4ABB7",
          "BA9CA4",
          "7E6D7F",
          "76574E"
        ]
      },
      {
        "name": "Mavi",
        "count": 40,
        "key": "55ACB4",
        "samples": [
          "FAF9F6",
          "C8D5E1",
          "7DCAD3",
          "ACB1C1",
          "7C97A3",
          "55737D",
          "304379"
        ]
      },
      {
        "name": "Yeşil",
        "count": 75,
        "key": "8EA961",
        "samples": [
          "EAFBC4",
          "D3E199",
          "B9CDBE",
          "BCB9A6",
          "95A04F",
          "758C4C",
          "50663F"
        ]
      }
    ]
  },
  {
    "id": "permolit-ic",
    "brand": "Permolit",
    "scope": "İç cephe",
    "total": 945,
    "families": [
      {
        "name": "Beyaz",
        "count": 108,
        "key": "F2E2CB",
        "samples": [
          "F0EEE6",
          "E6ECE8",
          "DDECE2",
          "F0E4D4",
          "F5DFD4",
          "F7DCC3",
          "EBD9E1"
        ]
      },
      {
        "name": "Gri",
        "count": 329,
        "key": "BDBDCE",
        "samples": [
          "E5EADD",
          "DFE1E6",
          "C8E0E5",
          "D7CDDB",
          "C5B6B1",
          "837F7C",
          "4E4C49"
        ]
      },
      {
        "name": "Bej",
        "count": 89,
        "key": "F5C592",
        "samples": [
          "F3E9C7",
          "F7E0A3",
          "FFD3AB",
          "F6CCAE",
          "E2C6A1",
          "CDB18E",
          "BAA371"
        ]
      },
      {
        "name": "Kahverengi",
        "count": 34,
        "key": "8B634D",
        "samples": [
          "A97A59",
          "8F766A",
          "916E50",
          "856B5E",
          "A5534E",
          "7A5647",
          "86423A"
        ]
      },
      {
        "name": "Sarı",
        "count": 41,
        "key": "E3B160",
        "samples": [
          "EEDD8D",
          "E8D170",
          "EAC382",
          "D6C076",
          "C6B82B",
          "ABA58A",
          "A9925D"
        ]
      },
      {
        "name": "Turuncu",
        "count": 51,
        "key": "F27B40",
        "samples": [
          "FFCB88",
          "ECB87D",
          "FF9F4D",
          "DB9931",
          "CA8E5A",
          "B78B58",
          "B57945"
        ]
      },
      {
        "name": "Kırmızı",
        "count": 34,
        "key": "C35244",
        "samples": [
          "E89E8E",
          "B995A7",
          "D86E66",
          "D65D3D",
          "C64B47",
          "AA4F78",
          "6C455A"
        ]
      },
      {
        "name": "Pembe",
        "count": 46,
        "key": "D2ACC9",
        "samples": [
          "F3D2CE",
          "E6C7D7",
          "F3B8B3",
          "E5AEB9",
          "DB9BB6",
          "B98DB0",
          "694F64"
        ]
      },
      {
        "name": "Mor",
        "count": 16,
        "key": "8F7CA9",
        "samples": [
          "CFC0D7",
          "C6AFC7",
          "C996C5",
          "A78DAB",
          "7B7192",
          "6E5B84",
          "5F5672"
        ]
      },
      {
        "name": "Mavi",
        "count": 87,
        "key": "677EA1",
        "samples": [
          "B4D8E4",
          "ACBDD4",
          "83A3CC",
          "7C8FA3",
          "3883A4",
          "5E5F76",
          "2C4B63"
        ]
      },
      {
        "name": "Turkuaz",
        "count": 47,
        "key": "84A59E",
        "samples": [
          "C0E4D8",
          "B8DCD6",
          "9BD0CA",
          "89BAC0",
          "24ABA4",
          "67857C",
          "3B5D64"
        ]
      },
      {
        "name": "Yeşil",
        "count": 63,
        "key": "5BAA79",
        "samples": [
          "D1E7C3",
          "ADDFB3",
          "B7C669",
          "8FB4A1",
          "6B9C75",
          "81813D",
          "30724F"
        ]
      }
    ]
  },
  {
    "id": "permolit-dis",
    "brand": "Permolit",
    "scope": "Dış cephe",
    "total": 261,
    "families": [
      {
        "name": "Beyaz",
        "count": 24,
        "key": "D9E8DD",
        "samples": [
          "F3EDDB",
          "F0EACF",
          "E3EBDD",
          "F8E1D0",
          "F2E0D3",
          "ECDFD4",
          "D0E4E2"
        ]
      },
      {
        "name": "Gri",
        "count": 77,
        "key": "A0B0AD",
        "samples": [
          "E5E9E0",
          "CAE0D8",
          "D3D0CA",
          "BDC4C2",
          "959F9D",
          "957F7D",
          "5E4E4B"
        ]
      },
      {
        "name": "Bej",
        "count": 47,
        "key": "E9C6A9",
        "samples": [
          "F2EBC8",
          "F6DCAC",
          "EAD6AF",
          "F5C8A6",
          "F0BF90",
          "CCAE76",
          "C3A08F"
        ]
      },
      {
        "name": "Kahverengi",
        "count": 15,
        "key": "A95748",
        "samples": [
          "A67A5B",
          "B66960",
          "A16E5F",
          "916966",
          "A95748",
          "7D6257",
          "7C554C"
        ]
      },
      {
        "name": "Sarı",
        "count": 20,
        "key": "DDB066",
        "samples": [
          "EFEBA3",
          "FCD586",
          "CAD671",
          "EAB152",
          "D6A64C",
          "C69240",
          "AD905C"
        ]
      },
      {
        "name": "Turuncu",
        "count": 21,
        "key": "AF8E6B",
        "samples": [
          "EFB769",
          "E5A854",
          "D49155",
          "C88D5C",
          "AF8E6B",
          "C57E4E",
          "BD714F"
        ]
      },
      {
        "name": "Kırmızı",
        "count": 6,
        "key": "B78C81",
        "samples": [
          "D0AAA7",
          "B6988E",
          "B69596",
          "B78C81",
          "B78884",
          "B47364"
        ]
      },
      {
        "name": "Pembe",
        "count": 3,
        "key": "E1ADA2",
        "samples": [
          "F2CBC2",
          "E1ADA2",
          "D5AEA6"
        ]
      },
      {
        "name": "Mavi",
        "count": 13,
        "key": "5D86A6",
        "samples": [
          "BBDAE3",
          "74B3C3",
          "79A4C0",
          "4C9CB6",
          "5D86A6",
          "24729B",
          "2D5D78"
        ]
      },
      {
        "name": "Turkuaz",
        "count": 15,
        "key": "6EB2B7",
        "samples": [
          "B5D8DE",
          "B1D5DE",
          "94C6C7",
          "8CBEAC",
          "6EB2B7",
          "539E93",
          "469699"
        ]
      },
      {
        "name": "Yeşil",
        "count": 20,
        "key": "5DA280",
        "samples": [
          "D6E0B9",
          "BBD7C4",
          "BACA5A",
          "A0B55F",
          "9E8A69",
          "837B5B",
          "546F5B"
        ]
      }
    ]
  },
  {
    "id": "ral-klasik",
    "brand": "RAL",
    "scope": "Klasik",
    "total": 209,
    "families": [
      {
        "name": "Sarı ve bej",
        "count": 29,
        "key": "A08F65",
        "samples": [
          "CDBA88",
          "CB8E00",
          "DDAF27",
          "F6A950",
          "F7B500",
          "E2A300",
          "F09200"
        ]
      },
      {
        "name": "Turuncu",
        "count": 12,
        "key": "D4652F",
        "samples": [
          "DD7907",
          "C63927",
          "E75B12",
          "E15501",
          "D4652F",
          "DB6A50",
          "FA4402"
        ]
      },
      {
        "name": "Kırmızı",
        "count": 23,
        "key": "D3545F",
        "samples": [
          "AB2524",
          "701F29",
          "703731",
          "D47479",
          "D14152",
          "B42041",
          "B24C43"
        ]
      },
      {
        "name": "Mor",
        "count": 12,
        "key": "904684",
        "samples": [
          "8A5A83",
          "D15B8F",
          "83639D",
          "4A203B",
          "904684",
          "C63678",
          "6B6880"
        ]
      },
      {
        "name": "Mavi",
        "count": 25,
        "key": "0E518D",
        "samples": [
          "384C70",
          "1D1F2A",
          "2E5978",
          "232D53",
          "21888F",
          "2F2A5A",
          "102C54"
        ]
      },
      {
        "name": "Yeşil",
        "count": 35,
        "key": "86A47C",
        "samples": [
          "327662",
          "40433B",
          "68825B",
          "468641",
          "008754",
          "007243",
          "25E712"
        ]
      },
      {
        "name": "Gri",
        "count": 38,
        "key": "818979",
        "samples": [
          "7E8B92",
          "756F61",
          "555548",
          "374447",
          "CBD0CC",
          "8F9695",
          "888175"
        ]
      },
      {
        "name": "Kahverengi",
        "count": 20,
        "key": "44322D",
        "samples": [
          "887142",
          "80542F",
          "6F4F28",
          "633A34",
          "3F3A3A",
          "79553C",
          "773C27"
        ]
      },
      {
        "name": "Beyaz ve siyah",
        "count": 15,
        "key": "FFFDE6",
        "samples": [
          "EFEBDC",
          "F4F8F4",
          "A5A8A6",
          "F7F9EF",
          "FFFDE6",
          "CFD3CD",
          "7E8182"
        ]
      }
    ]
  }
];
