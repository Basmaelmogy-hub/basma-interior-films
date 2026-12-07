/* =====================================================================
   ALL SITE WORK LIVES HERE. Edit this file only to add or change clients.

   To add a new client: copy one { client: ... } block below, paste it
   inside `projects`, and change the names and file names.

   Each film:
     room     – what the film shows (Reception, Majlis, Bedroom ...)
     src      – the video file (put it next to index.html)
     poster   – a still image from the video (.jpg)
     skip     – optional: seconds to skip at the start of the video
     end      – optional: stop the video here (cuts the outro / contact card)
     featured – optional: makes it a big full-screen film at the top.
                blur = background image, tags = small lines on the left
   ===================================================================== */
window.SITE = {
  /* numbers shown in the hero and the "proof" section */
  stats: { films: 79, clients: 10, years: 5 },

  /* the small "Showreel" box in the hero opens this video */
  showreel: { src: "a6.mp4", poster: "a6.jpg", title: "2025 recap" },

  /* extra names for the moving client strip (clients with no films on the site yet) */
  extraClients: ["Nasser Al Amaad", "Omar Bkazi"],

  projects: [
    {
      /* name as it appears in the reels; outros already cut out of these files */
      client: "A2Z Architects Studio",
      year: 2026,
      films: [
        { room: "Reception design", src: "a1.mp4", poster: "a1.jpg",
          featured: { blur: "ap1.jpg", tags: ["Interior film", "9:16 vertical", "Reception", "Mansoura, Egypt", "Cut and grade"] } },
        { room: "Men's salon", src: "a2.mp4", poster: "a2.jpg", year: 2025,
          featured: { blur: "ap2.jpg", tags: ["Interior film", "9:16 vertical", "Men's salon", "Sheikh Zayed, Cairo", "Cut and grade"] } },
        { room: "Dining room", src: "a3.mp4", poster: "a3.jpg" },
        { room: "Bridal boutique", src: "a4.mp4", poster: "a4.jpg" },
        { room: "Bedroom, design to reality", src: "a5.mp4", poster: "a5.jpg", year: 2025 },
        { room: "2025 recap", src: "a6.mp4", poster: "a6.jpg", year: 2025 },
        { room: "Dining room post I", src: "a7.mp4", poster: "a7.jpg", year: 2025 },
        { room: "Dining room post II", src: "a8.mp4", poster: "a8.jpg", year: 2025 }
      ]
    },
    {
      /* outros already cut out of these files */
      client: "Mostafa Abdelbaky",
      year: 2025,
      films: [
        { room: "Bedroom moods", src: "m1.mp4", poster: "m1.jpg" },
        { room: "Master bedroom & dressing", src: "m2.mp4", poster: "m2.jpg" },
        { room: "Marble bathroom", src: "m3.mp4", poster: "m3.jpg" },
        { room: "Girls' bedroom", src: "m4.mp4", poster: "m4.jpg" },
        { room: "Kids' room, design to reality", src: "m5.mp4", poster: "m5.jpg", year: 2026 }
      ]
    },
    {
      /* outros already cut out of these files */
      client: "Brixu",
      year: 2025,
      films: [
        { room: "Living room, Iraq", src: "b1.mp4", poster: "b1.jpg" },
        { room: "Living room, Iraq: render shots", src: "b6.mp4", poster: "b6.jpg" },
        { room: "Aroma café", src: "b2.mp4", poster: "b2.jpg" },
        { room: "Apartment, before and after", src: "b3.mp4", poster: "b3.jpg" },
        { room: "Stone bathroom", src: "b4.mp4", poster: "b4.jpg" },
        { room: "Floors and doors, finishing", src: "b5.mp4", poster: "b5.jpg" }
      ]
    },
    {
      client: "Mr Nader",
      year: 2026,
      films: [
        { room: "Living room", src: "f1.mp4", poster: "f1.jpg", end: 22.9 },
        { room: "Dining room", src: "f2.mp4", poster: "f2.jpg", skip: 4, end: 20.9,
          featured: { blur: "fp2.jpg", tags: ["Interior film", "9:16 vertical", "Dining room", "Light + materials", "Cut and grade"] } },
        { room: "Kitchen & laundry", src: "f3.mp4", poster: "f3.jpg", end: 31.4 }
      ]
    },
    {
      client: "Abdullah Al Fawran",
      year: 2026,
      films: [
        { room: "Living room", src: "f4.mp4", poster: "f4.jpg", skip: 4, end: 18.6 }
      ]
    },
    {
      client: "Al Jaafari",
      year: 2026,
      films: [
        { room: "Living & dining", src: "f5.mp4", poster: "f5.jpg", end: 13.4 }
      ]
    },
    {
      client: "Nader Al Anzi",
      year: 2026,
      films: [
        { room: "Majlis", src: "f6.mp4", poster: "f6.jpg", end: 18.4,
          featured: { blur: "fp6.jpg", tags: ["Interior film", "9:16 vertical", "Majlis", "Gold and light", "Cut and grade"] } }
      ]
    },
    {
      client: "Private residence",
      year: 2026,
      films: [
        { room: "Office & bathroom", src: "f7.mp4", poster: "f7.jpg", end: 25.6 },
        { room: "Living room", src: "f8.mp4", poster: "f8.jpg", end: 17.6 }
      ]
    },
    {
      client: "Magda",
      year: 2026,
      films: [
        { room: "Terrace & landscape", src: "f9.mp4", poster: "f9.jpg", end: 17.1 }
      ]
    }
  ]
};
