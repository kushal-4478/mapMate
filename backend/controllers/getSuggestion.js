import axios from 'axios';
import asyncHandler from '../utils/asyncHandler.js';

const categoryByVenueType = {
  restaurant: 'catering.restaurant',
  cafe: 'catering.cafe',
  bar: 'catering.bar',
  park: 'leisure.park',
  movie_theater: 'entertainment.culture.cinema',
  museum: 'entertainment.museum'
};

const calculateMidpoint = (location1, location2) => ({
  lat: (location1.lat + location2.lat) / 2,
  lng: (location1.lng + location2.lng) / 2
});

// Fetch nearby venues around the calculated midpoint using Geoapify Places.
export const getSuggestions = asyncHandler(async (req, res) => {
  const { location1, location2, type, radius = 5000 } = req.body;

  if (!location1 || !location2 || !type) {
    return res.status(400).json({ message: 'Please provide both locations and a venue type' });
  }

  if (!Number.isFinite(location1.lat) || !Number.isFinite(location1.lng) ||
      !Number.isFinite(location2.lat) || !Number.isFinite(location2.lng)) {
    return res.status(400).json({ message: 'Locations must contain numeric latitude and longitude values' });
  }

  const category = categoryByVenueType[type];
  if (!category) {
    return res.status(400).json({ message: 'Unsupported venue type' });
  }

  const apiKey = process.env.GEOAPIFY_API_KEY;
  const apiBaseUrl = process.env.GEOAPIFY_API_BASE_URL || 'https://api.geoapify.com';
  if (!apiKey) {
    return res.status(503).json({ message: 'Venue search is not configured' });
  }

  const midpoint = calculateMidpoint(location1, location2);

  try {
    const response = await axios.get(`${apiBaseUrl}/v2/places`, {
      params: {
        categories: category,
        filter: `circle:${midpoint.lng},${midpoint.lat},${radius}`,
        bias: `proximity:${midpoint.lng},${midpoint.lat}`,
        limit: 20,
        apiKey
      }
    });

    const suggestions = (response.data.features || []).map((feature) => {
      const properties = feature.properties || {};
      const [lng, lat] = feature.geometry?.coordinates || [];

      return {
        name: properties.name || properties.address_line1 || 'Unnamed venue',
        vicinity: properties.formatted || properties.address_line2 || 'Address not available',
        formatted_address: properties.formatted,
        place_id: properties.place_id || properties.datasource?.raw?.id,
        geometry: { location: { lat, lng } },
        types: properties.categories || [],
        rating: properties.rating,
        user_ratings_total: properties.user_ratings_total,
        price_level: properties.price_level
      };
    });

    res.status(200).json({ midpoint, suggestions });
  } catch (error) {
    const providerMessage = error.response?.data?.message || error.message;
    console.error('Venue search failed:', providerMessage);
    res.status(502).json({
      message: 'Failed to fetch venue suggestions',
      details: providerMessage
    });
  }
});
