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
  stats: { films: 68, clients: 7, years: 5 },

  /* the small "Showreel" box in the hero opens this video */
  showreel: { src: "f7.mp4", poster: "f7.jpg", title: "Showreel 2026", end: 25.6 },

  /* extra names for the moving client strip (clients with no films on the site yet) */
  extraClients: ["Nasser Al Amaad", "Omar Bkazi"],

  projects: [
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
        { room: "Living room", src: "f4.mp4", poster: "f4.jpg", skip: 4, end: 18.6,
          featured: { blur: "fp4.jpg", tags: ["Interior film", "9:16 vertical", "Living room", "Soft light", "Cut and grade"] } }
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
