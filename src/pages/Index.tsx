import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import heroImage from "@/assets/hero-agriculture.jpg";
import { 
  Sprout, 
  Cloud, 
  Sparkles, 
  ShoppingCart, 
  Newspaper, 
  Bug,
  TrendingUp,
  Droplets,
  ArrowRight
} from "lucide-react";

const Index = () => {
  const features = [
    {
      icon: Sprout,
      title: "Crop Prediction & Recommendation",
      description: "AI-powered suggestions for best crops based on soil, season, and regional data",
      color: "text-primary"
    },
    {
      icon: Droplets,
      title: "Fertilizer Advisory",
      description: "Smart fertilizer recommendations based on soil nutrient analysis",
      color: "text-secondary"
    },
    {
      icon: Cloud,
      title: "Weather Forecast & Rainfall",
      description: "Real-time weather updates and 4-day rainfall predictions",
      color: "text-accent"
    },
    {
      icon: TrendingUp,
      title: "Yield Prediction",
      description: "Estimate crop yields using ML models with rainfall and fertilizer data",
      color: "text-primary"
    },
    {
      icon: Bug,
      title: "Pest & Disease Detection",
      description: "Image-based AI detection for crop diseases and pest identification",
      color: "text-destructive"
    },
    {
      icon: Sparkles,
      title: "AI Chatbot Assistant",
      description: "Conversational help in regional languages powered by OpenAI",
      color: "text-accent"
    },
    {
      icon: Newspaper,
      title: "Agriculture News",
      description: "Live agriculture news and updates from reliable sources",
      color: "text-secondary"
    },
    {
      icon: ShoppingCart,
      title: "Direct Crop Marketplace",
      description: "Sell your crops directly to customers with secure online payments",
      color: "text-primary"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${heroImage})`,
            filter: 'brightness(0.4)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 via-transparent to-background" />
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <Badge className="mb-6 bg-primary/20 text-primary-foreground border-primary/30 backdrop-blur-sm">
            AI-Powered Smart Agriculture
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-white animate-fade-in">
            Krishivaani
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
            Empowering farmers with intelligent crop predictions, weather insights, 
            and data-driven agricultural decisions
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-primary hover:bg-primary-glow text-primary-foreground shadow-lg hover:shadow-glow transition-all">
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-secondary/20 text-secondary-foreground border-secondary/30">
              Platform Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
              Everything You Need for Smart Farming
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A complete agricultural ecosystem combining AI, ML, and real-time data
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="border-border hover:shadow-soft transition-all hover:-translate-y-1 bg-card"
              >
                <CardHeader>
                  <feature.icon className={`h-12 w-12 mb-4 ${feature.color}`} />
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-muted-foreground">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Transform Your Farming?
          </h2>
          <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of farmers already using Krishivaani for smarter agricultural decisions
          </p>
          <Button size="lg" variant="secondary" className="shadow-lg hover:shadow-xl transition-all">
            Start Your Free Trial
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-card border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-4 text-foreground">Krishivaani</h3>
          <p className="text-muted-foreground mb-6">
            AI-Powered Smart Agriculture Advisory Platform
          </p>
          <p className="text-sm text-muted-foreground">
            © 2025 Krishivaani. Empowering farmers with technology.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
