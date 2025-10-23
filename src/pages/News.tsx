import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Newspaper, Calendar, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  image: string | null;
  publishedAt: string;
  source: {
    name: string;
  };
}

const News = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchNews = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('agriculture-news');

      if (error) throw error;

      setArticles(data.articles);
    } catch (error: any) {
      console.error('News fetch error:', error);
      toast({
        title: "Error",
        description: "Failed to fetch news. Showing demo articles.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  const getCategoryFromSource = (sourceName: string) => {
    const name = sourceName.toLowerCase();
    if (name.includes('tech')) return 'Technology';
    if (name.includes('policy') || name.includes('government')) return 'Policy';
    if (name.includes('weather')) return 'Weather';
    if (name.includes('market')) return 'Market';
    return 'General';
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Policy: "bg-primary/20 text-primary border-primary/30",
      Technology: "bg-accent/20 text-accent border-accent/30",
      Weather: "bg-secondary/20 text-secondary-foreground border-secondary/30",
      Market: "bg-primary/20 text-primary border-primary/30",
      General: "bg-muted/50 text-foreground border-muted",
    };
    return colors[category] || "bg-muted";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-foreground flex items-center justify-center gap-3">
            <Newspaper className="h-10 w-10 text-primary" />
            Agriculture News
          </h1>
          <p className="text-lg text-muted-foreground mb-4">
            Stay updated with the latest in farming and agritech
          </p>
          <Button 
            onClick={fetchNews} 
            variant="outline" 
            size="sm"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh News
              </>
            )}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {articles.map((article, idx) => {
              const category = getCategoryFromSource(article.source.name);
              return (
                <Card key={idx} className="hover:shadow-lg transition-all hover:-translate-y-1 flex flex-col">
                  {article.image && (
                    <div className="w-full h-48 overflow-hidden rounded-t-lg">
                      <img 
                        src={article.image} 
                        alt={article.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                      <Badge className={getCategoryColor(category)}>
                        {category}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(article.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <CardTitle className="text-xl line-clamp-2">{article.title}</CardTitle>
                    <CardDescription className="text-xs">
                      Source: {article.source.name}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between">
                    <CardDescription className="text-base mb-4 line-clamp-3">
                      {article.description}
                    </CardDescription>
                    {article.url !== '#' && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => window.open(article.url, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Read Full Article
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default News;
