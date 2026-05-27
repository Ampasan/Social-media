export const CURRENT_USER = {
  id: "user-zero",
  name: "Zero LL",
  handle: "@zero",
  status: "Online",
  avatar:
    "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818245/zero_gz2379.png",
};

export const CONTACT_USERS = [
  {
    id: "user-Renn",
    name: "Renn SF",
    handle: "@Renn",
    status: "Online",
    avatar:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818243/renn_ck6gtc.png",
  },
  {
    id: "user-marcello",
    name: "Marcello R",
    handle: "@marcello",
    status: "Aktif 5 menit lalu",
    avatar:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818243/marcello_juxo0y.png",
  },
  {
    id: "user-star",
    name: "Starless",
    handle: "@star",
    status: "Aktif 10 menit lalu",
    avatar:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818242/Starless_hispvo.png",
  },
];

export const APP_USERS = [...CONTACT_USERS, CURRENT_USER];

export const POSTS = [
  {
    id: "1",
    author: "Marcello R",
    authorAvatar:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818243/marcello_juxo0y.png",
    imageUrl:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818243/Post1_zvdccz.png",
    caption: "My font gwehjh sedang ngapain yah",
    time: "Baru saja",
    likes: 240,
    comments: [
      { id: "c-1", user: "Renn SF", text: "Dafont" },
      { id: "c-2", user: "Zero LL", text: "My im3 guwe" },
    ],
  },
  {
    id: "2",
    author: "Renn SF",
    authorAvatar:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818243/renn_ck6gtc.png",
    imageUrl:
      "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779818243/Post2_hrouag.png",
    caption: "Orang baik",
    time: "12 menit",
    likes: 128,
    comments: [
      { id: "c-3", user: "Zero LL", text: "Sementara itu ada anomali yang nyatet kode alam" },
      { id: "c-4", user: "Starless", text: "Malah diberi minum" },
      { id: "c-5", user: "Marcello R", text: "Sangat membantu" },
    ],
  },
];
