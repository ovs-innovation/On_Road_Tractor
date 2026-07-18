import Brand from '../models/Brand.js';

// @desc    Get all brands
// @route   GET /api/brands
// @access  Public
export const getBrands = async (req, res) => {
  try {
    const isFeatured = req.query.featured;
    const filter = isFeatured === 'true' ? { isFeatured: true } : {};
    const brands = await Brand.find(filter).sort({ name: 1 });
    res.json(brands);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get brand by slug
// @route   GET /api/brands/:slug
// @access  Public
export const getBrandBySlug = async (req, res) => {
  try {
    const brand = await Brand.findOne({ slug: req.params.slug });
    if (brand) {
      res.json(brand);
    } else {
      res.status(404).json({ message: 'Brand not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a brand
// @route   POST /api/brands
// @access  Private/Admin
export const createBrand = async (req, res) => {
  const { name, logo, banner, description, country, website, isFeatured, seoTitle, seoDescription } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  try {
    const brandExists = await Brand.findOne({ slug });
    if (brandExists) {
      return res.status(400).json({ message: 'Brand already exists' });
    }

    const brand = new Brand({
      name,
      slug,
      logo,
      banner,
      description,
      country,
      website,
      isFeatured,
      seoTitle,
      seoDescription,
    });

    const createdBrand = await brand.save();
    res.status(201).json(createdBrand);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a brand
// @route   PUT /api/brands/:id
// @access  Private/Admin
export const updateBrand = async (req, res) => {
  const { name, logo, banner, description, country, website, isFeatured, seoTitle, seoDescription } = req.body;

  try {
    const brand = await Brand.findById(req.params.id);

    if (brand) {
      brand.name = name || brand.name;
      brand.logo = logo || brand.logo;
      brand.banner = banner || brand.banner;
      brand.description = description || brand.description;
      brand.country = country || brand.country;
      brand.website = website || brand.website;
      brand.isFeatured = isFeatured !== undefined ? isFeatured : brand.isFeatured;
      brand.seoTitle = seoTitle || brand.seoTitle;
      brand.seoDescription = seoDescription || brand.seoDescription;

      if (name) {
        brand.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      }

      const updatedBrand = await brand.save();
      res.json(updatedBrand);
    } else {
      res.status(404).json({ message: 'Brand not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a brand
// @route   DELETE /api/brands/:id
// @access  Private/Admin
export const deleteBrand = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);

    if (brand) {
      await brand.deleteOne();
      res.json({ message: 'Brand removed' });
    } else {
      res.status(404).json({ message: 'Brand not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
