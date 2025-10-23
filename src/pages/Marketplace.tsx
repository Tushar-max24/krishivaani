import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ShoppingCart, MapPin, Plus, Phone, Edit, Trash2, CreditCard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { User } from "@supabase/supabase-js";

interface CropListing {
  id: string;
  user_id: string;
  crop_name: string;
  quantity: number;
  unit: string;
  price_per_unit: number;
  location: string;
  description: string | null;
  contact_phone: string | null;
  created_at: string;
  status: "available" | "sold";
}

const Marketplace = () => {
  const [listings, setListings] = useState<CropListing[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<CropListing | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    crop_name: "",
    quantity: "",
    unit: "quintal",
    price_per_unit: "",
    location: "",
    description: "",
    contact_phone: "",
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    fetchListings();
    return () => subscription.unsubscribe();
  }, []);

  const fetchListings = async () => {
    const { data, error } = await supabase
      .from('crop_listings')
      .select('*')
      .eq('status', 'available')
      .order('created_at', { ascending: false });
    if (error) console.error('Error fetching listings:', error);
    else setListings(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast({ title: "Authentication required", description: "Please sign in to list crops", variant: "destructive" });
    setLoading(true);

    const payload = {
      crop_name: formData.crop_name,
      quantity: parseFloat(formData.quantity),
      unit: formData.unit,
      price_per_unit: parseFloat(formData.price_per_unit),
      location: formData.location,
      description: formData.description || null,
      contact_phone: formData.contact_phone || null,
      status: "available",
    };

    try {
      if (editingListing) {
        // Update existing listing
        const { error } = await supabase.from('crop_listings').update(payload).eq('id', editingListing.id);
        if (error) throw error;
        toast({ title: "Listing updated successfully!" });
      } else {
        // Create new listing
        const { error } = await supabase.from('crop_listings').insert([{ ...payload, user_id: user.id }]);
        if (error) throw error;
        toast({ title: "Your crop listing has been created!" });
      }
      setOpen(false);
      setEditingListing(null);
      setFormData({ crop_name: "", quantity: "", unit: "quintal", price_per_unit: "", location: "", description: "", contact_phone: "" });
      fetchListings();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err.message || "Failed to save listing", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this listing?")) return;

    const { error } = await supabase.from('crop_listings').delete().eq('id', id).eq('user_id', user.id);
    if (error) {
      toast({ title: "Error", description: "Failed to delete listing", variant: "destructive" });
    } else {
      toast({ title: "Listing deleted successfully" });
      fetchListings();
    }
  };

  const handleBuy = async (listing: CropListing) => {
    if (!user) return toast({ title: "Authentication required", description: "Please sign in to buy crops", variant: "destructive" });
    const buyQuantity = prompt(`Enter quantity to buy (max ${listing.quantity} ${listing.unit}):`);
    if (!buyQuantity) return;
    const qty = parseFloat(buyQuantity);
    if (isNaN(qty) || qty <= 0 || qty > listing.quantity) return alert("Invalid quantity");

    try {
      const newQty = listing.quantity - qty;
      const { error } = await supabase.from('crop_listings').update({ quantity: newQty, status: newQty === 0 ? "sold" : "available" }).eq('id', listing.id);
      if (error) throw error;
      toast({ title: "Purchase successful!" });
      fetchListings();
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err.message || "Failed to buy crop", variant: "destructive" });
    }
  };

  const openEditDialog = (listing: CropListing) => {
    setEditingListing(listing);
    setFormData({
      crop_name: listing.crop_name,
      quantity: listing.quantity.toString(),
      unit: listing.unit,
      price_per_unit: listing.price_per_unit.toString(),
      location: listing.location,
      description: listing.description || "",
      contact_phone: listing.contact_phone || "",
    });
    setOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-foreground flex items-center justify-center gap-3">
            <ShoppingCart className="h-10 w-10 text-primary" />
            Crop Marketplace
          </h1>
          <p className="text-lg text-muted-foreground">Buy and sell crops directly - no middlemen</p>
        </div>

        <div className="max-w-7xl mx-auto mb-8">
          <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="py-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Want to sell your crops?</h3>
                  <p className="text-muted-foreground">List your produce and reach buyers directly</p>
                </div>
                <Dialog open={open} onOpenChange={setOpen}>
                  <DialogTrigger asChild>
                    <Button size="lg" className="bg-primary">
                      <Plus className="h-4 w-4 mr-2" />
                      {editingListing ? "Edit Listing" : "List Your Crop"}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>{editingListing ? "Edit Crop Listing" : "Create Crop Listing"}</DialogTitle>
                      <DialogDescription>
                        Fill in the details to {editingListing ? "update" : "list"} your crop for sale
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="crop_name">Crop Name</Label>
                        <Input
                          id="crop_name"
                          value={formData.crop_name}
                          onChange={(e) => setFormData({ ...formData, crop_name: e.target.value })}
                          placeholder="e.g., Organic Rice"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="quantity">Quantity</Label>
                          <Input
                            id="quantity"
                            type="number"
                            step="0.01"
                            value={formData.quantity}
                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                            placeholder="500"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="unit">Unit</Label>
                          <Input
                            id="unit"
                            value={formData.unit}
                            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                            placeholder="quintal"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="price">Price per Unit (₹)</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          value={formData.price_per_unit}
                          onChange={(e) => setFormData({ ...formData, price_per_unit: e.target.value })}
                          placeholder="2800"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          placeholder="Punjab"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="contact">Contact Phone</Label>
                        <Input
                          id="contact"
                          type="tel"
                          value={formData.contact_phone}
                          onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                          placeholder="+91 98765 43210"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Textarea
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          placeholder="Additional details about your crop..."
                          rows={3}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Saving..." : editingListing ? "Update Listing" : "Create Listing"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {listings.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground text-lg">No listings available yet. Be the first to list!</p>
            </div>
          ) : (
            listings.map((listing) => (
              <Card key={listing.id} className="hover:shadow-lg transition-all hover:-translate-y-1">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="text-6xl mb-4">🌾</div>
                    <Badge className={`bg-${listing.status === "available" ? "primary/20 text-primary border-primary/30" : "muted/20 text-muted-foreground"}`}>
                      {listing.status === "available" ? "Available" : "Sold"}
                    </Badge>
                  </div>
                  <CardTitle className="text-2xl">{listing.crop_name}</CardTitle>
                  <CardDescription className="text-base">
                    {listing.description || "Fresh produce"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">{listing.location}</span>
                  </div>
                  <div className="text-muted-foreground">
                    <span className="text-sm">Available: {listing.quantity} {listing.unit}</span>
                  </div>
                  <div className="pt-2 border-t border-border">
                    <p className="text-2xl font-bold text-primary">
                      ₹{listing.price_per_unit.toLocaleString('en-IN')}/{listing.unit}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap pt-2">
                    {listing.contact_phone && (
                      <Button className="flex-1" variant="default">
                        <Phone className="h-4 w-4 mr-2" />
                        {listing.contact_phone}
                      </Button>
                    )}
                    {user && listing.user_id === user.id && (
                      <>
                        <Button className="flex-1" variant="secondary" onClick={() => openEditDialog(listing)}>
                          <Edit className="h-4 w-4 mr-2" /> Edit
                        </Button>
                        <Button className="flex-1" variant="destructive" onClick={() => handleDelete(listing.id)}>
                          <Trash2 class                          ="h-4 w-4 mr-2" /> Delete
                        </Button>
                      </>
                    )}
                    {user && listing.user_id !== user.id && listing.status === "available" && (
                      <Button className="flex-1" variant="primary" onClick={() => handleBuy(listing)}>
                        <CreditCard className="h-4 w-4 mr-2" /> Buy
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Marketplace;

