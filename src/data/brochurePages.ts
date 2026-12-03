export interface BrochurePage {
  pageNumber: number;
  index: number;
  imageSrc: string;
  sectionCode: string;
  title: string;
  subtitle: string;
  isHardCover?: boolean;
}

export const PDF_BROCHURE_URL =
  '/assets/aistudio/DSB_Interior_2BHK_Dream_Art_Brochure_9e08d2f8.pdf';

export const PDF_DOWNLOAD_FILENAME = 'DSB_Interior_2BHK_Dream_Art_Brochure.pdf';

// Exact pixel dimensions of the brochure pages (1240 x 1754)
export const PAGE_ASPECT_RATIO = 1240 / 1754;

export const BROCHURE_PAGES: BrochurePage[] = [
  {
    pageNumber: 1,
    index: 0,
    imageSrc: '/pages/page-01.jpg',
    sectionCode: 'Cover',
    title: '2BHK Dream Art',
    subtitle: 'Complete Apartment Interior Design Solution · ₹9,49,000/-',
    isHardCover: true,
  },
  {
    pageNumber: 2,
    index: 1,
    imageSrc: '/pages/page-02.jpg',
    sectionCode: 'Intro',
    title: 'Why Choose Us?',
    subtitle: '400+ Clients · Mission, Vision & Quality Standards',
  },
  {
    pageNumber: 3,
    index: 2,
    imageSrc: '/pages/page-03.jpg',
    sectionCode: '01',
    title: 'Foyer',
    subtitle: 'Safety Door, Designer Panelling & Shoe Rack',
  },
  {
    pageNumber: 4,
    index: 3,
    imageSrc: '/pages/page-04.jpg',
    sectionCode: '02',
    title: 'Living Room',
    subtitle: 'Luxurious 15′ Sofa, TV Unit, Center Table & POP',
  },
  {
    pageNumber: 5,
    index: 4,
    imageSrc: '/pages/page-05.jpg',
    sectionCode: '03',
    title: 'Kitchen',
    subtitle: 'Soft-Close Tandem Units, Acrylic Finish & Crockery Unit',
  },
  {
    pageNumber: 6,
    index: 5,
    imageSrc: '/pages/page-06.jpg',
    sectionCode: '04',
    title: 'Children Bedroom',
    subtitle: 'Hydraulic Storage Bed, Wardrobe & Study Table',
  },
  {
    pageNumber: 7,
    index: 6,
    imageSrc: '/pages/page-07.jpg',
    sectionCode: '05',
    title: 'Master Bedroom',
    subtitle: '6′×6.5′ Bed, Full-Height Wardrobe & Dressing Unit',
  },
  {
    pageNumber: 8,
    index: 7,
    imageSrc: '/pages/page-08.jpg',
    sectionCode: '06',
    title: 'Included in Package',
    subtitle: 'Asian Paints Royal, Ply & Laminate, Curtains & Cleaning',
  },
  {
    pageNumber: 9,
    index: 8,
    imageSrc: '/pages/page-09.jpg',
    sectionCode: '07',
    title: 'Excluded in Package',
    subtitle: 'AC Work, Electronics, Extra Electric Points & Artifacts',
  },
  {
    pageNumber: 10,
    index: 9,
    imageSrc: '/pages/page-10.jpg',
    sectionCode: '08',
    title: 'Selection Options',
    subtitle: 'Laminates, Acrylic, Fabrics, Wallpaper & CNC Designs',
  },
  {
    pageNumber: 11,
    index: 10,
    imageSrc: '/pages/page-11.jpg',
    sectionCode: '09',
    title: 'Material Details',
    subtitle: 'BWR 303 ISI Plywood, Brands & Hardware Specifications',
  },
  {
    pageNumber: 12,
    index: 11,
    imageSrc: '/pages/page-12.jpg',
    sectionCode: '10',
    title: 'Payment Schedule',
    subtitle: 'Milestone Breakdown from Booking to Handover',
  },
  {
    pageNumber: 13,
    index: 12,
    imageSrc: '/pages/page-13.jpg',
    sectionCode: '11',
    title: 'Terms and Conditions',
    subtitle: 'GST, Execution Guidelines & Project Terms',
  },
  {
    pageNumber: 14,
    index: 13,
    imageSrc: '/pages/page-14.jpg',
    sectionCode: 'Contact',
    title: 'Let’s Build Your Dream Home',
    subtitle: 'Bopal, Ahmedabad · +91 99983 38827',
    isHardCover: true,
  },
];
