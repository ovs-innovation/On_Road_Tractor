import Tractor from '../models/Tractor.js';
import Brand from '../models/Brand.js';

// @desc    Get all tractors with filters, sorting, search, pagination
// @route   GET /api/tractors
// @access  Public
export const getTractors = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      brand,
      category,
      minPrice,
      maxPrice,
      minHp,
      maxHp,
      sort,
    } = req.query;

    const query = {};

    // 1. Search Query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { features: { $regex: search, $options: 'i' } },
      ];
    }

    // 2. Brand Filter (slug or ID)
    if (brand) {
      const foundBrand = await Brand.findOne({ slug: brand });
      if (foundBrand) {
        query.brand = foundBrand._id;
      } else if (brand.match(/^[0-9a-fA-F]{24}$/)) {
        query.brand = brand;
      }
    }

    // 3. Category Filter
    if (category) {
      query.category = category;
    }

    // 4. Price Filter
    if (minPrice || maxPrice) {
      query.minPrice = {};
      if (minPrice) query.minPrice.$gte = Number(minPrice);
      if (maxPrice) query.minPrice.$lte = Number(maxPrice);
    }

    // 5. HP Filter
    if (minHp || maxHp) {
      query.hp = {};
      if (minHp) query.hp.$gte = Number(minHp);
      if (maxHp) query.hp.$lte = Number(maxHp);
    }

    // Determine Sort Options
    let sortOptions = {};
    if (sort === 'priceAsc') {
      sortOptions = { minPrice: 1 };
    } else if (sort === 'priceDesc') {
      sortOptions = { minPrice: -1 };
    } else if (sort === 'hpAsc') {
      sortOptions = { hp: 1 };
    } else if (sort === 'hpDesc') {
      sortOptions = { hp: -1 };
    } else if (sort === 'rating') {
      sortOptions = { rating: -1 };
    } else {
      sortOptions = { createdAt: -1 }; // default newest
    }

    // Pagination
    const skip = (Number(page) - 1) * Number(limit);
    const count = await Tractor.countDocuments(query);
    const tractors = await Tractor.find(query)
      .populate('brand', 'name slug logo')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      tractors,
      page: Number(page),
      pages: Math.ceil(count / Number(limit)),
      total: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tractor by slug
// @route   GET /api/tractors/slug/:slug
// @access  Public
export const getTractorBySlug = async (req, res) => {
  try {
    const tractor = await Tractor.findOne({ slug: req.params.slug }).populate('brand', 'name slug logo description');
    if (tractor) {
      res.json(tractor);
    } else {
      res.status(404).json({ message: 'Tractor not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get tractor by ID
// @route   GET /api/tractors/:id
// @access  Public
export const getTractorById = async (req, res) => {
  try {
    const tractor = await Tractor.findById(req.params.id).populate('brand', 'name slug logo');
    if (tractor) {
      res.json(tractor);
    } else {
      res.status(404).json({ message: 'Tractor not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a tractor
// @route   POST /api/tractors
// @access  Private/Admin
export const createTractor = async (req, res) => {
  const {
    name,
    brand,
    minPrice,
    maxPrice,
    hp,
    category,
    specs,
    features,
    pros,
    cons,
    images,
    videoUrl,
    brochureUrl,
    colors,
    stock,
    status,
    seoTitle,
    seoDescription,
  } = req.body;

  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}-${hp}hp`;

  try {
    const tractorExists = await Tractor.findOne({ slug });
    if (tractorExists) {
      return res.status(400).json({ message: 'Tractor model already exists with this slug' });
    }

    const tractor = new Tractor({
      name,
      slug,
      brand,
      minPrice,
      maxPrice,
      hp,
      category,
      specs,
      features,
      pros,
      cons,
      images,
      videoUrl,
      brochureUrl,
      colors,
      stock,
      status,
      seoTitle,
      seoDescription,
    });

    const createdTractor = await tractor.save();
    res.status(201).json(createdTractor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a tractor
// @route   PUT /api/tractors/:id
// @access  Private/Admin
export const updateTractor = async (req, res) => {
  try {
    const tractor = await Tractor.findById(req.params.id);

    if (tractor) {
      tractor.name = req.body.name || tractor.name;
      tractor.brand = req.body.brand || tractor.brand;
      tractor.minPrice = req.body.minPrice || tractor.minPrice;
      tractor.maxPrice = req.body.maxPrice || tractor.maxPrice;
      tractor.hp = req.body.hp || tractor.hp;
      tractor.category = req.body.category || tractor.category;
      tractor.specs = req.body.specs || tractor.specs;
      tractor.features = req.body.features || tractor.features;
      tractor.pros = req.body.pros || tractor.pros;
      tractor.cons = req.body.cons || tractor.cons;
      tractor.images = req.body.images || tractor.images;
      tractor.videoUrl = req.body.videoUrl || tractor.videoUrl;
      tractor.brochureUrl = req.body.brochureUrl || tractor.brochureUrl;
      tractor.colors = req.body.colors || tractor.colors;
      tractor.stock = req.body.stock !== undefined ? req.body.stock : tractor.stock;
      tractor.status = req.body.status || tractor.status;
      tractor.seoTitle = req.body.seoTitle || tractor.seoTitle;
      tractor.seoDescription = req.body.seoDescription || tractor.seoDescription;

      if (req.body.name || req.body.hp) {
        const nameVal = req.body.name || tractor.name;
        const hpVal = req.body.hp || tractor.hp;
        tractor.slug = `${nameVal.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}-${hpVal}hp`;
      }

      const updatedTractor = await tractor.save();
      res.json(updatedTractor);
    } else {
      res.status(404).json({ message: 'Tractor not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a tractor
// @route   DELETE /api/tractors/:id
// @access  Private/Admin
export const deleteTractor = async (req, res) => {
  try {
    const tractor = await Tractor.findById(req.params.id);

    if (tractor) {
      await tractor.deleteOne();
      res.json({ message: 'Tractor removed' });
    } else {
      res.status(404).json({ message: 'Tractor not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
