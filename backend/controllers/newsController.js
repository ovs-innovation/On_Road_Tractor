import News from '../models/News.js';

// @desc    Get all news
// @route   GET /api/news
// @access  Public
export const getNews = async (req, res) => {
  try {
    const { category, featured } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (featured === 'true') filter.isFeatured = true;

    const newsItems = await News.find(filter).sort({ createdAt: -1 });
    res.json(newsItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get news by slug
// @route   GET /api/news/:slug
// @access  Public
export const getNewsBySlug = async (req, res) => {
  try {
    const newsItem = await News.findOne({ slug: req.params.slug });
    if (newsItem) {
      res.json(newsItem);
    } else {
      res.status(404).json({ message: 'News item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a news item
// @route   POST /api/news
// @access  Private/Admin
export const createNews = async (req, res) => {
  const { title, content, category, featuredImage, author, isFeatured, seoTitle, seoDescription } = req.body;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  try {
    const newsExists = await News.findOne({ slug });
    if (newsExists) {
      return res.status(400).json({ message: 'News title already exists' });
    }

    const newsItem = new News({
      title,
      slug,
      content,
      category,
      featuredImage,
      author,
      isFeatured,
      seoTitle,
      seoDescription,
    });

    const createdNews = await newsItem.save();
    res.status(201).json(createdNews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a news item
// @route   PUT /api/news/:id
// @access  Private/Admin
export const updateNews = async (req, res) => {
  try {
    const newsItem = await News.findById(req.params.id);

    if (newsItem) {
      newsItem.title = req.body.title || newsItem.title;
      newsItem.content = req.body.content || newsItem.content;
      newsItem.category = req.body.category || newsItem.category;
      newsItem.featuredImage = req.body.featuredImage || newsItem.featuredImage;
      newsItem.author = req.body.author || newsItem.author;
      newsItem.isFeatured = req.body.isFeatured !== undefined ? req.body.isFeatured : newsItem.isFeatured;
      newsItem.seoTitle = req.body.seoTitle || newsItem.seoTitle;
      newsItem.seoDescription = req.body.seoDescription || newsItem.seoDescription;

      if (req.body.title) {
        newsItem.slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      }

      const updatedNews = await newsItem.save();
      res.json(updatedNews);
    } else {
      res.status(404).json({ message: 'News item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a news item
// @route   DELETE /api/news/:id
// @access  Private/Admin
export const deleteNews = async (req, res) => {
  try {
    const newsItem = await News.findById(req.params.id);

    if (newsItem) {
      await newsItem.deleteOne();
      res.json({ message: 'News item removed' });
    } else {
      res.status(404).json({ message: 'News item not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
