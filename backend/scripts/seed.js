import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Brand from '../models/Brand.js';
import Tractor from '../models/Tractor.js';
import Dealer from '../models/Dealer.js';
import Blog from '../models/Blog.js';
import News from '../models/News.js';
import Video from '../models/Video.js';
import Review from '../models/Review.js';
import Settings from '../models/Settings.js';
import Coupon from '../models/Coupon.js';
import Implement from '../models/Implement.js';
import Harvester from '../models/Harvester.js';
import Tyre from '../models/Tyre.js';
import Enquiry from '../models/Enquiry.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/onroadtractor';

const seedDatabase = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected! Clearing existing data...');

    await User.deleteMany();
    await Brand.deleteMany();
    await Tractor.deleteMany();
    await Dealer.deleteMany();
    await Blog.deleteMany();
    await News.deleteMany();
    await Video.deleteMany();
    await Review.deleteMany();
    await Settings.deleteMany();
    await Coupon.deleteMany();
    await Implement.deleteMany();
    await Harvester.deleteMany();
    await Tyre.deleteMany();

    console.log('Data cleared. Creating default admin and users...');

    // 1. Create Admins and Users
    const adminUser = await User.create({
      name: 'Admin',
      email: 'admin@onroadtractor.com',
      phone: '+91 99999 99999',
      password: 'Admin@123', // Automatically hashed in pre-save
      role: 'admin',
    });

    const regularUser = await User.create({
      name: 'Rohan Sharma',
      email: 'rohan@example.com',
      phone: '+91 98765 43210',
      password: 'userpassword123',
      role: 'user',
    });

    const farmerUser = await User.create({
      name: 'Baldev Singh',
      email: 'baldev@example.com',
      phone: '+91 91234 56789',
      password: 'userpassword123',
      role: 'user',
    });

    console.log('Admin & Users created successfully.');
    console.log('Seeding Brands...');

    // 2. Seed Brands (18 Major Tractor Brands)
    const brandData = [
      { name: 'Mahindra', country: 'India', website: 'https://www.mahindratractor.com' },
      { name: 'Swaraj', country: 'India', website: 'https://www.swarajtractors.com' },
      { name: 'Sonalika', country: 'India', website: 'https://www.sonalika.com' },
      { name: 'John Deere', country: 'United States', website: 'https://www.deere.com' },
      { name: 'New Holland', country: 'Italy', website: 'https://www.newholland.com' },
      { name: 'Massey Ferguson', country: 'United Kingdom', website: 'https://www.masseyferguson.com' },
      { name: 'Eicher', country: 'India', website: 'https://www.eichertractors.in' },
      { name: 'Farmtrac', country: 'India', website: 'https://www.escortstractors.com' },
      { name: 'Powertrac', country: 'India', website: 'https://www.escortstractors.com' },
      { name: 'Kubota', country: 'Japan', website: 'https://www.kubota.com' },
      { name: 'ACE', country: 'India', website: 'https://www.ace-cranes.com' },
      { name: 'Indo Farm', country: 'India', website: 'https://www.indofarm.in' },
      { name: 'Preet', country: 'India', website: 'https://www.preet.co.in' },
      { name: 'Solis', country: 'Japan', website: 'https://www.solis-tractors.co.in' },
      { name: 'Captain', country: 'India', website: 'https://www.captaintractors.com' },
      { name: 'VST', country: 'India', website: 'https://www.vsttractors.com' },
      { name: 'Force', country: 'India', website: 'https://www.forcemotors.com' },
      { name: 'Escorts', country: 'India', website: 'https://www.escorts.co.in' }
    ].map((b, idx) => ({
      ...b,
      slug: b.name.toLowerCase().replace(/\s+/g, '-'),
      logo: `https://images.unsplash.com/photo-1599933333919-482085dc3c95?auto=format&fit=crop&q=80&w=150`,
      banner: `https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=1200`,
      description: `${b.name} is a leading brand in the agricultural sector, manufacturing highly durable, fuel-efficient tractors and farming equipment.`,
      isFeatured: idx < 6, // first 6 featured
      seoTitle: `${b.name} Tractors Price List 2026, Specs, Models & Reviews`,
      seoDescription: `Find complete information about ${b.name} Tractors in India. View latest models, spec sheets, on-road prices, features and reviews.`,
    }));

    const seededBrands = await Brand.insertMany(brandData);
    console.log('Seeded Brands successfully.');
    console.log('Generating Tractors (80-120 models)...');

    // 3. Seed Tractors (Dynamic Generation - 6 models per Brand = 108 models total)
    const tractors = [];
    const tractorImages = [
      'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1599933333919-482085dc3c95?auto=format&fit=crop&q=80&w=600',
    ];

    const modelSeries = ['Novo', 'Yuvo', 'XP Plus', 'PowerMax', 'AgriStar', 'Tiger', 'Classic', 'Super', 'Pro-Series', 'Supreme'];
    const suffixes = ['DI', 'DI-i', 'XM', 'RX', 'FE', 'FX', 'HD', 'EV'];

    for (const brand of seededBrands) {
      // 6 models per brand
      const modelConfigs = [
        { hp: 20, cylinders: 1, category: 'Mini', basePrice: 280000, suffix: 'DI Mini' },
        { hp: 30, cylinders: 2, category: 'Mini', basePrice: 420000, suffix: 'Orchard Special' },
        { hp: 45, cylinders: 3, category: 'Popular', basePrice: 620000, suffix: 'DI' },
        { hp: 50, cylinders: 3, category: 'Popular', basePrice: 720000, suffix: 'XP Plus' },
        { hp: 60, cylinders: 4, category: 'Latest Launches', basePrice: 890000, suffix: 'PowerMax' },
        { hp: 75, cylinders: 0, category: 'Electric', basePrice: 1250000, suffix: 'EV-75' } // Electric model
      ];

      for (let i = 0; i < modelConfigs.length; i++) {
        const config = modelConfigs[i];
        const seriesName = modelSeries[(brand.name.length + i) % modelSeries.length];
        const modelName = `${brand.name} ${seriesName} ${config.hp} ${config.suffix}`;
        const slug = modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const minPrice = config.basePrice;
        const maxPrice = Math.round(config.basePrice * 1.08);

        const imgIdx = (brand.name.length + i) % tractorImages.length;
        const mainImage = tractorImages[imgIdx];
        const gallery = [
          tractorImages[(imgIdx + 1) % tractorImages.length],
          tractorImages[(imgIdx + 2) % tractorImages.length],
        ];

        const isElectric = config.category === 'Electric';

        const specs = {
          engine: {
            hp: config.hp,
            cylinders: isElectric ? 0 : config.cylinders,
            rpm: isElectric ? 3000 : 2100,
            coolant: isElectric ? 'Liquid-Cooled Motor' : 'Forced circulation of coolant',
            filter: isElectric ? 'Maintenance Free' : 'Dry type with clogging sensor',
            cc: isElectric ? 0 : config.hp * 65,
          },
          transmission: {
            clutch: isElectric ? 'Direct Drive / Automatic' : 'Dual Clutch',
            gearbox: isElectric ? 'Single Speed Automatic' : '8 Forward + 2 Reverse',
            battery: isElectric ? '80 kWh Lithium-Ion' : '12V 88AH',
            alternator: isElectric ? 'Regenerative Braking' : '36 Amp',
            forwardSpeed: isElectric ? '0-40 km/h' : '2.9 - 31.2 km/h',
            reverseSpeed: isElectric ? '0-30 km/h' : '4.1 - 14.5 km/h',
          },
          hydraulics: {
            liftingCapacity: config.hp * 32, // proportional lift
            linkage: '3 Point Category II',
            valves: 'Double Acting Spool Valve',
          },
          tyres: {
            front: config.hp > 40 ? '7.50-16' : '6.00-16',
            rear: config.hp > 40 ? '16.9-28' : '13.6-28',
          },
          warranty: {
            years: 6,
            hours: 6000,
          },
          mileage: isElectric ? 'Optimal energy recovery / charge lasts 8 hours' : '12-15 kmpl equivalent',
          fuelTank: {
            capacity: isElectric ? 0 : config.hp * 1.2,
          },
        };

        const features = [
          'High torque backup',
          'Heavy-duty front axle',
          'Power Steering',
          isElectric ? 'Eco & Power Drive Modes' : 'Dual Clutch',
          'Ergonomic operator cabin with adjustable seat',
          'Mobile charging socket & digital meter console',
        ];

        const pros = [
          isElectric ? 'Zero emissions and fuel costs' : 'Exceptional fuel efficiency',
          'Best-in-class lifting capacity',
          'Long service interval (250 hours)',
        ];

        const cons = [
          'Higher initial acquisition cost',
          isElectric ? 'Requires charging infrastructure setup' : 'Slight engine cabin noise at maximum throttle',
        ];

        tractors.push({
          name: modelName,
          slug,
          brand: brand._id,
          minPrice,
          maxPrice,
          hp: config.hp,
          rating: +(4.2 + Math.random() * 0.7).toFixed(1),
          reviewsCount: Math.floor(Math.random() * 40) + 5,
          category: config.category,
          specs,
          features,
          pros,
          cons,
          images: [mainImage, ...gallery],
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          brochureUrl: '#',
          colors: ['Red', 'Blue', 'Forest Green'],
          stock: Math.floor(Math.random() * 20) + 5,
          status: 'active',
          seoTitle: `${modelName} Price in India 2026, Specs, Mileage & Features`,
          seoDescription: `Get details of ${modelName} tractor including ex-showroom price, engine details, gear specifications, tyre size, lifting capacity, and local dealers.`,
        });
      }
    }

    const seededTractors = await Tractor.insertMany(tractors);
    console.log(`Seeded ${seededTractors.length} Tractors successfully.`);
    console.log('Seeding Implements...');

    // 4. Seed Farm Implements (20 Items)
    const implementNames = [
      'Rotavator', 'Cultivator', 'Disc Harrow', 'MB Plough', 'Seed Drill', 
      'Happy Seeder', 'Laser Land Leveller', 'Straw Reaper', 'Baler', 'Ridger', 
      'Potato Planter', 'Fertilizer Spreader', 'Water Tanker', 'Trolley', 'Trailer', 
      'Post Hole Digger', 'Boom Sprayer', 'Super Seeder', 'Power Weeder', 'Rotary Tiller'
    ];

    const implementsData = implementNames.map((name, idx) => {
      const slug = name.toLowerCase().replace(/\s+/g, '-');
      const specs = new Map();
      specs.set('Weight', `${200 + idx * 25} kg`);
      specs.set('Blade Count', `${36 + (idx % 3) * 6}`);
      specs.set('Working Width', `${5 + (idx % 4)} Feet`);

      return {
        name,
        slug,
        brand: seededBrands[idx % seededBrands.length]._id,
        price: 45000 + (idx * 12000),
        hpRequired: `${35 + (idx % 4) * 10} HP - ${55 + (idx % 4) * 10} HP`,
        specs,
        features: [
          'High carbon steel blades for durability',
          'Heavy duty gearbox for smooth transmission',
          'Sturdy frame construction suitable for harsh fields',
        ],
        description: `This heavy-duty ${name} is designed to optimize soil tillage and planting preparation, ensuring higher productivity.`,
        image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400',
        isFeatured: idx < 6,
      };
    });

    await Implement.insertMany(implementsData);
    console.log('Seeded 20 Implements successfully.');
    console.log('Seeding Harvesters...');

    // 5. Seed Harvesters (6 Items)
    const harvestersData = [
      'Combine Harvester', 'Mini Harvester', 'Paddy Harvester', 
      'Wheat Harvester', 'Maize Harvester', 'Sugarcane Harvester'
    ].map((name, idx) => {
      const slug = name.toLowerCase().replace(/\s+/g, '-');
      const specs = new Map();
      specs.set('Engine Power', `${75 + idx * 10} HP`);
      specs.set('Cutter Bar Width', `${10 + idx * 2} Feet`);
      specs.set('Grain Tank Capacity', `${1500 + idx * 200} Litres`);

      return {
        name,
        slug,
        brand: seededBrands[idx % seededBrands.length]._id,
        price: 1200000 + (idx * 300000),
        specs,
        features: [
          'Dual stage cleaner for clean grains',
          'High speed crop cutter bars',
          'Ergonomic driver cabin with wide-angle visibility',
        ],
        description: `Premium ${name} providing fast threshing and crop cleaning workflows. Highly efficient for broad-acre farming.`,
        image: 'https://images.unsplash.com/photo-1599933333919-482085dc3c95?auto=format&fit=crop&q=80&w=400',
        isFeatured: true,
      };
    });

    await Harvester.insertMany(harvestersData);
    console.log('Seeded 6 Harvesters successfully.');
    console.log('Seeding Dealers...');

    // 6. Seed Dealers (12 Dealers across major states)
    const dealersData = [
      { name: 'Ludhiana Tractor Agency', city: 'Ludhiana', state: 'Punjab', address: 'Ferozepur Road, Ludhiana, Punjab' },
      { name: 'Karnal Agri Motors', city: 'Karnal', state: 'Haryana', address: 'GT Road, Karnal, Haryana' },
      { name: 'Jaipur Farm Equipments', city: 'Jaipur', state: 'Rajasthan', address: 'VKI Area, Jaipur, Rajasthan' },
      { name: 'Meerut Showroom & Spares', city: 'Meerut', state: 'Uttar Pradesh', address: 'Delhi Meerut Road, Meerut, UP' },
      { name: 'Ahmedabad Land Motors', city: 'Ahmedabad', state: 'Gujarat', address: 'Sarkhej Gandhinagar Highway, Ahmedabad, Gujarat' },
      { name: 'Pune Tractor Junction', city: 'Pune', state: 'Maharashtra', address: 'Hadapsar Bypass, Pune, Maharashtra' },
      { name: 'Indore Crop Vehicles', city: 'Indore', state: 'Madhya Pradesh', address: 'Dewas Naka, Indore, MP' },
      { name: 'Bengaluru Agri Hub', city: 'Bengaluru', state: 'Karnataka', address: 'Tumkur Road, Peenya, Bengaluru, Karnataka' },
      { name: 'Vijayawada Farm House', city: 'Vijayawada', state: 'Andhra Pradesh', address: 'Benz Circle, Vijayawada, AP' },
      { name: 'Coimbatore Agro Spares', city: 'Coimbatore', state: 'Tamil Nadu', address: 'Avinashi Road, Coimbatore, Tamil Nadu' },
      { name: 'Patna Tractors & Tools', city: 'Patna', state: 'Bihar', address: 'Anisabad Chauraha, Patna, Bihar' },
      { name: 'Bardhaman Crop Machines', city: 'Bardhaman', state: 'West Bengal', address: 'Grand Trunk Road, Bardhaman, WB' }
    ].map((d) => ({
      ...d,
      phone: '+91 98888 77777',
      whatsapp: '+91 98888 77777',
      email: `contact@${d.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}.com`,
      workingHours: '9:00 AM - 6:30 PM (Mon-Sat)',
      rating: 4.8,
      status: 'active',
      gallery: [
        'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=400'
      ]
    }));

    await Dealer.insertMany(dealersData);
    console.log('Seeded 12 Dealers successfully.');
    console.log('Seeding Blogs & News...');

    // 7. Seed Blogs (10 items)
    const blogData = [
      { title: 'Best Tractor Under 7 Lakh in India', slug: 'best-tractor-under-7-lakh-india' },
      { title: 'Tractor Buying Guide 2026: Points to Keep in Mind', slug: 'tractor-buying-guide-2026' },
      { title: 'Top 10 Indian Tractor Brands in 2026', slug: 'top-10-indian-tractor-brands-2026' },
      { title: 'Best Tractor for Wheat Farming: Model Comparison', slug: 'best-tractor-for-wheat-farming' },
      { title: 'Why Sonalika Tigers are Leading Orchard Farming', slug: 'sonalika-tiger-orchard-farming' },
      { title: 'How to Maintain Your Tractor Engine in Monsoon', slug: 'maintain-tractor-engine-monsoon' },
      { title: 'Diesel vs Electric Tractor: The Ultimate Tech Duel', slug: 'diesel-vs-electric-tractor-tech-duel' },
      { title: 'Tractor Finance and Loan Subsidy Guide 2026', slug: 'tractor-finance-loan-subsidy-guide' },
      { title: 'Government Subsidy Schemes for Farm Implements', slug: 'subsidy-schemes-farm-implements' },
      { title: 'Agri Technology Updates: Automatic GPS Steering', slug: 'agri-tech-automatic-gps-steering' }
    ].map((b, idx) => ({
      ...b,
      content: `Buying and maintaining agricultural machinery requires professional insights. In this article, we deep-dive into ${b.title}, evaluating market specifications, Ex-showroom prices, long-term maintenance cycles, and field fuel consumption matrices. Our expert panel reviewed multiple models from Swaraj, Mahindra, John Deere, and Sonalika to outline the best features, pros, cons, and performance ratios.`,
      featuredImage: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=800',
      tags: ['Tractors', 'Farming Tech', 'Buying Tips'],
      category: 'Tractor Tech',
      readTime: '6 mins read',
      isFeatured: idx < 3,
      seoTitle: `${b.title} | On Road Tractor Tech Blogs`,
      seoDescription: `Read about ${b.title}. Get the latest insights, farming tips, pricing sheets, and implement compatibility guidelines.`,
    }));

    await Blog.insertMany(blogData);
    console.log('Seeded 10 Blogs successfully.');

    // 8. Seed News (6 items)
    const newsData = [
      { title: 'Mahindra Launches Next-Gen Oja Series Tractors', slug: 'mahindra-launches-next-gen-oja-series' },
      { title: 'Swaraj Unveils Autonomous Tractor Steering Tech', slug: 'swaraj-unveils-autonomous-steering-tech' },
      { title: 'Government Announces 50% Subsidy on Laser Levellers', slug: 'government-announces-subsidy-laser-levellers' },
      { title: 'John Deere Smart-Apply Spray System Wins Agri Innovation Award', slug: 'john-deere-smart-apply-agri-award' },
      { title: 'National Bank Approves Fast-Track Agro Equipment Loans', slug: 'national-bank-fast-track-loans' },
      { title: 'EV Charging Grid Plan for Rural Farm Cooperatives Revealed', slug: 'ev-charging-grid-rural-cooperatives' }
    ].map((n, idx) => ({
      ...n,
      content: `The agricultural sector is rapidly evolving. In a significant announcement regarding ${n.title}, industry leaders highlighted the introduction of high-end machinery configurations, eco-friendly drive modes, and streamlined financing applications designed to help small and medium scale farmers scale crop productivity.`,
      featuredImage: 'https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=800',
      category: idx % 2 === 0 ? 'Launch News' : 'Government News',
      isFeatured: true,
      seoTitle: `${n.title} | On Road Tractor News`,
      seoDescription: `Get the latest update on ${n.title}. Stay informed with breaking news from the agricultural sector.`,
    }));

    await News.insertMany(newsData);
    console.log('Seeded 6 News entries successfully.');

    // 9. Seed Videos (YouTube reviews)
    const videoData = seededTractors.slice(0, 10).map((t, idx) => ({
      title: `${t.name} In-depth Walkthrough & Load Test`,
      youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      thumbnail: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400',
      tractor: t._id,
    }));

    await Video.insertMany(videoData);
    console.log('Seeded 10 Videos successfully.');

    // 10. Seed Reviews
    const reviews = [];
    const reviewTexts = [
      'Amazing pulling power on wet soil. Perfect for paddy farming.',
      'Extremely fuel efficient. Exceeded expectations during rotavation operations.',
      'Excellent turning radius. Ideal for narrow orchard borders.',
      'Strong cabin comfort and smooth double-acting hydraulic levers.',
      'Robust construct. Standard spare parts are easily accessible in local retail markets.'
    ];

    for (let i = 0; i < 20; i++) {
      const tractorIdx = Math.floor(Math.random() * seededTractors.length);
      reviews.push({
        name: i % 2 === 0 ? 'Rohan Sharma' : 'Baldev Singh',
        tractor: seededTractors[tractorIdx]._id,
        rating: Math.floor(Math.random() * 2) + 4, // 4 or 5 stars
        comment: reviewTexts[i % reviewTexts.length],
        approved: true,
      });
    }

    await Review.insertMany(reviews);
    console.log('Seeded Reviews successfully.');

    // 11. Seed Enquiries
    const dealers = await Dealer.find();
    const enquiries = [];
    for (let i = 0; i < 15; i++) {
      const tractorIdx = Math.floor(Math.random() * seededTractors.length);
      const dealerIdx = Math.floor(Math.random() * dealers.length);
      const typeList = ['general', 'finance', 'insurance', 'dealer', 'offer'];
      const statusList = ['pending', 'contacted', 'completed'];

      enquiries.push({
        name: i % 2 === 0 ? 'Rohan Sharma' : 'Baldev Singh',
        email: i % 2 === 0 ? 'rohan@example.com' : 'baldev@example.com',
        phone: '+91 98765 43210',
        query: 'Interested in knowing the on-road price in my city and available finance options.',
        tractor: seededTractors[tractorIdx]._id,
        dealer: dealers[dealerIdx]._id,
        type: typeList[i % typeList.length],
        status: statusList[i % statusList.length],
      });
    }

    await Enquiry.insertMany(enquiries);
    console.log('Seeded 15 Enquiries successfully.');

    // 12. Seed Settings
    await Settings.create({
      siteName: 'ON ROAD TRACTOR',
      contactEmail: 'info@onroadtractor.com',
      contactPhone: '+91 98765 43210',
      address: 'Agro Marketplace Center, New Delhi, India',
      socialLinks: {
        facebook: 'https://facebook.com/onroadtractor',
        instagram: 'https://instagram.com/onroadtractor',
        youtube: 'https://youtube.com/onroadtractor',
        twitter: 'https://twitter.com/onroadtractor',
      },
      footerText: '© 2026 ON ROAD TRACTOR. All Rights Reserved. India\'s Premier Agricultural Marketplace.',
      bannerTitle: 'Compare, Buy & Finance Premium Farm Tractors',
      bannerSubtitle: 'Get exact ex-showroom & on-road pricing lists, connect with certified dealers, and apply for government subsidized loans.',
    });
    console.log('Seeded global Settings successfully.');

    // 13. Seed Coupons
    const expiryDate = new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + 1); // 1 year expiry

    await Coupon.insertMany([
      { code: 'AGRI50', discountType: 'percentage', discountValue: 10, minPurchase: 10000, expiryDate },
      { code: 'FARM1000', discountType: 'flat', discountValue: 1000, minPurchase: 50000, expiryDate },
      { code: 'HARVESTSAVE', discountType: 'percentage', discountValue: 15, minPurchase: 100000, expiryDate }
    ]);
    console.log('Seeded Coupons successfully.');

    // 14. Seed Tyres
    const tyreBrands = ['BKT', 'MRF', 'Apollo', 'CEAT', 'JK Tyre'];
    const tyreModels = ['Agrimax', 'Shakti', 'AgriGold', 'Farm King', 'Sona'];
    const tyreSpecs = [
      { size: '6.00-16', type: 'Front', price: 3500 },
      { size: '7.50-16', type: 'Front', price: 5800 },
      { size: '12.4-28', type: 'Rear', price: 18500 },
      { size: '13.6-28', type: 'Rear', price: 23500 },
      { size: '16.9-28', type: 'Rear', price: 31000 }
    ];

    const tyreData = [];
    for (let i = 0; i < 15; i++) {
      const brand = tyreBrands[i % tyreBrands.length];
      const model = tyreModels[i % tyreModels.length];
      const config = tyreSpecs[i % tyreSpecs.length];

      const specsMap = new Map();
      specsMap.set('Ply Rating', '8 PR');
      specsMap.set('Pattern', 'R1 Lug');
      specsMap.set('Inflation Pressure', '22 PSI');

      tyreData.push({
        brand,
        model,
        size: config.size,
        type: config.type,
        price: config.price,
        specs: specsMap,
        image: 'https://images.unsplash.com/photo-1527847263472-aa5338d178b8?auto=format&fit=crop&q=80&w=400'
      });
    }

    await Tyre.insertMany(tyreData);
    console.log('Seeded 15 agricultural Tyres successfully.');

    console.log('\n==================================================');
    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('Admin Email: admin@onroadtractor.com');
    console.log('Admin Password: Admin@123');
    console.log('==================================================');

    await mongoose.disconnect();
    console.log('Disconnected from database.');
  } catch (error) {
    console.error('Seeding process failed:', error);
    process.exit(1);
  }
};

seedDatabase();
