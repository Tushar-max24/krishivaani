import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Fetching agriculture news');

    // Using GNews API (free tier available)
    // Alternative: NewsAPI, but GNews has better free tier
    const apiKey = 'YOUR_GNEWS_API_KEY'; // Free at https://gnews.io/
    
    // Fetch agriculture-related news
    const newsUrl = `https://gnews.io/api/v4/search?q=agriculture OR farming OR crops&lang=en&country=in&max=10&apikey=${apiKey}`;
    
    const response = await fetch(newsUrl);
    
    if (!response.ok) {
      // Fallback to demo data if API fails
      console.log('Using fallback demo news data');
      const demoArticles = [
        {
          title: "New Government Subsidy for Organic Farming Announced",
          description: "The agriculture ministry announces increased subsidies for farmers transitioning to organic farming methods.",
          url: "#",
          image: null,
          publishedAt: new Date().toISOString(),
          source: { name: "Agriculture Today" }
        },
        {
          title: "AI-Powered Pest Detection Shows 95% Accuracy",
          description: "Latest ML models can now detect crop diseases from smartphone photos with unprecedented accuracy.",
          url: "#",
          image: null,
          publishedAt: new Date(Date.now() - 86400000).toISOString(),
          source: { name: "Agri Tech News" }
        },
        {
          title: "Rainfall Predictions Improve Crop Planning",
          description: "Advanced weather forecasting helps farmers optimize planting schedules and reduce water waste.",
          url: "#",
          image: null,
          publishedAt: new Date(Date.now() - 172800000).toISOString(),
          source: { name: "Farm Weather India" }
        },
        {
          title: "Direct-to-Consumer Farming Marketplaces Growing",
          description: "Online platforms connecting farmers directly with buyers show 40% increase in farmer income.",
          url: "#",
          image: null,
          publishedAt: new Date(Date.now() - 259200000).toISOString(),
          source: { name: "Market Watch" }
        },
        {
          title: "Sustainable Fertilizer Alternatives Gain Traction",
          description: "Bio-fertilizers and natural alternatives reduce environmental impact while maintaining yields.",
          url: "#",
          image: null,
          publishedAt: new Date(Date.now() - 345600000).toISOString(),
          source: { name: "Green Farming" }
        },
        {
          title: "Drone Technology Revolutionizing Farm Management",
          description: "Agricultural drones enable precision farming and real-time crop monitoring at scale.",
          url: "#",
          image: null,
          publishedAt: new Date(Date.now() - 432000000).toISOString(),
          source: { name: "Tech Agriculture" }
        }
      ];

      return new Response(
        JSON.stringify({ articles: demoArticles }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    
    const articles = data.articles.map((article: any) => ({
      title: article.title,
      description: article.description,
      url: article.url,
      image: article.image,
      publishedAt: article.publishedAt,
      source: article.source
    }));

    console.log(`Fetched ${articles.length} agriculture news articles`);

    return new Response(
      JSON.stringify({ articles }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in agriculture-news function:', error);
    
    // Return demo data on error
    const demoArticles = [
      {
        title: "New Government Subsidy for Organic Farming Announced",
        description: "The agriculture ministry announces increased subsidies for farmers transitioning to organic farming methods.",
        url: "#",
        image: null,
        publishedAt: new Date().toISOString(),
        source: { name: "Agriculture Today" }
      },
      {
        title: "AI-Powered Pest Detection Shows 95% Accuracy",
        description: "Latest ML models can now detect crop diseases from smartphone photos with unprecedented accuracy.",
        url: "#",
        image: null,
        publishedAt: new Date(Date.now() - 86400000).toISOString(),
        source: { name: "Agri Tech News" }
      },
      {
        title: "Rainfall Predictions Improve Crop Planning",
        description: "Advanced weather forecasting helps farmers optimize planting schedules and reduce water waste.",
        url: "#",
        image: null,
        publishedAt: new Date(Date.now() - 172800000).toISOString(),
        source: { name: "Farm Weather India" }
      }
    ];

    return new Response(
      JSON.stringify({ articles: demoArticles }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
