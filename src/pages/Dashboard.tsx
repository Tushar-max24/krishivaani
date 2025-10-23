import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, MapPin, Phone, Mail, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { User as SupabaseUser } from "@supabase/supabase-js";

interface Listing {
  id: string;
  crop_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  status: string;
  created_at: string;
}

const Dashboard = () => {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      fetchMyListings(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate("/auth");
        return;
      }
      setUser(session.user);
      fetchMyListings(session.user.id);
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchMyListings = async (userId: string) => {
    const { data } = await supabase
      .from('crop_listings')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    setMyListings(data || []);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Farmer Dashboard</h1>
          <p className="text-muted-foreground">Manage your profile and listings</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">{user.user_metadata?.full_name || user.email}</p>
                  <p className="text-sm text-muted-foreground">Farmer</p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Joined {new Date(user.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>My Listings</CardTitle>
              <CardDescription>
                {myListings.length} active listing{myListings.length !== 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {myListings.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No listings yet. Visit the marketplace to create your first listing!
                </p>
              ) : (
                <div className="space-y-4">
                  {myListings.map((listing) => (
                    <div
                      key={listing.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg hover:border-primary transition-colors"
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold">{listing.crop_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {listing.quantity} {listing.unit} @ ₹{listing.price_per_unit}/{listing.unit}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Listed {new Date(listing.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge
                        className={
                          listing.status === 'available'
                            ? 'bg-primary/20 text-primary border-primary/30'
                            : 'bg-muted'
                        }
                      >
                        {listing.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
