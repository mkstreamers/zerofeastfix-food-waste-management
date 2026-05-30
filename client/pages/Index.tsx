import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Upload,
  MapPin,
  Utensils,
  Users,
  Leaf,
  TrendingUp,
  Heart,
  Globe,
  Star,
  Check,
  Facebook,
  Twitter,
  Instagram,
  Mail,
  Phone,
  MapPinIcon,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function Index() {
  const [impactStats, setImpactStats] = useState({
    mealsSaved: 0,
    ngosSupported: 0,
    co2Reduced: 0,
  });

  // Animated counter effect
  useEffect(() => {
    const animateValue = (
      start: number,
      end: number,
      duration: number,
      callback: (value: number) => void,
    ) => {
      let startTimestamp: number | null = null;
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        callback(Math.floor(progress * (end - start) + start));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    };

    // Simulate real impact numbers
    setTimeout(() => {
      animateValue(0, 245623, 2000, (value) =>
        setImpactStats((prev) => ({ ...prev, mealsSaved: value })),
      );
      animateValue(0, 1247, 2000, (value) =>
        setImpactStats((prev) => ({ ...prev, ngosSupported: value })),
      );
      animateValue(0, 89432, 2000, (value) =>
        setImpactStats((prev) => ({ ...prev, co2Reduced: value })),
      );
    }, 500);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-orange-50">
      {/* Header Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">ZeroFeastFix</span>
            </div>

            <nav className="hidden md:flex items-center space-x-8">
              <a
                href="#how-it-works"
                className="text-gray-600 hover:text-sustainability-green transition-colors"
              >
                How It Works
              </a>
              <a
                href="#impact"
                className="text-gray-600 hover:text-sustainability-green transition-colors"
              >
                Impact
              </a>
              <Link
                to="/about"
                className="text-gray-600 hover:text-sustainability-green transition-colors"
              >
                About
              </Link>
              <a
                href="#contact"
                className="text-gray-600 hover:text-sustainability-green transition-colors"
              >
                Contact
              </a>
            </nav>

            <div className="flex items-center space-x-3">
              <Link to="/login">
                <Button
                  variant="ghost"
                  className="text-gray-600 hover:text-sustainability-green"
                >
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-sustainability-green hover:bg-sustainability-green-dark text-white">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-12 lg:pt-32 lg:pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <Badge className="mb-4 bg-sustainability-orange/10 text-sustainability-orange border-sustainability-orange/20">
                🌱 Reducing Food Waste • Fighting Hunger
              </Badge>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Turn Surplus into{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sustainability-green to-sustainability-orange">
                  Smiles
                </span>
              </h1>

              <p className="text-xl text-gray-600 mb-8 max-w-lg">
                Connect food donors with NGOs to reduce waste, feed communities,
                and create a sustainable future. Every donation matters.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/donate">
                  <Button
                    size="lg"
                    className="bg-sustainability-green hover:bg-sustainability-green-dark text-white px-8 py-3 text-lg"
                  >
                    <Utensils className="w-5 h-5 mr-2" />
                    Donate Food
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>

                <Link to="/partner">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-sustainability-orange text-sustainability-orange hover:bg-sustainability-orange hover:text-white px-8 py-3 text-lg"
                  >
                    <Users className="w-5 h-5 mr-2" />
                    Partner NGO
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="relative z-10">
                <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-0">
                  <CardContent className="p-8">
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-full flex items-center justify-center mx-auto mb-4">
                        <Heart className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        Real-Time Impact
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-sustainability-green/10 rounded-lg">
                        <div className="text-2xl font-bold text-sustainability-green">
                          {impactStats.mealsSaved.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">Meals Saved</div>
                      </div>
                      <div className="text-center p-4 bg-sustainability-orange/10 rounded-lg">
                        <div className="text-2xl font-bold text-sustainability-orange">
                          {impactStats.ngosSupported.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">
                          NGOs Supported
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-center p-4 bg-sustainability-blue/10 rounded-lg">
                      <div className="text-2xl font-bold text-sustainability-blue">
                        {impactStats.co2Reduced.toLocaleString()} kg
                      </div>
                      <div className="text-sm text-gray-600">CO₂ Reduced</div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Background decoration */}
              <div className="absolute inset-0 -z-10">
                <div className="absolute top-4 right-4 w-72 h-72 bg-sustainability-green/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-4 left-4 w-72 h-72 bg-sustainability-orange/20 rounded-full blur-3xl"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">
              Simple Process
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our streamlined process makes food donation simple, efficient, and
              impactful
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-sustainability-green to-sustainability-green-light rounded-full flex items-center justify-center mx-auto mb-6">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                <div className="absolute top-4 right-4 w-8 h-8 bg-sustainability-green text-white rounded-full flex items-center justify-center text-sm font-bold">
                  1
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Upload
                </h3>
                <p className="text-gray-600 mb-4">
                  Upload photos and details of surplus food. Add expiry dates
                  and location for efficient pickup.
                </p>
                <ul className="text-left text-sm text-gray-500 space-y-1">
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-green mr-2" />
                    Quick photo upload
                  </li>
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-green mr-2" />
                    Auto-expiry alerts
                  </li>
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-green mr-2" />
                    Location mapping
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-sustainability-orange to-sustainability-orange-light rounded-full flex items-center justify-center mx-auto mb-6">
                  <MapPin className="w-8 h-8 text-white" />
                </div>
                <div className="absolute top-4 right-4 w-8 h-8 bg-sustainability-orange text-white rounded-full flex items-center justify-center text-sm font-bold">
                  2
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Pickup
                </h3>
                <p className="text-gray-600 mb-4">
                  NGOs near you get notified instantly. Schedule pickup times
                  that work for everyone.
                </p>
                <ul className="text-left text-sm text-gray-500 space-y-1">
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-orange mr-2" />
                    Real-time notifications
                  </li>
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-orange mr-2" />
                    Flexible scheduling
                  </li>
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-orange mr-2" />
                    Live tracking
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-sustainability-blue to-blue-400 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <div className="absolute top-4 right-4 w-8 h-8 bg-sustainability-blue text-white rounded-full flex items-center justify-center text-sm font-bold">
                  3
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  Serve
                </h3>
                <p className="text-gray-600 mb-4">
                  Food reaches those who need it most. Track your impact and get
                  donation certificates.
                </p>
                <ul className="text-left text-sm text-gray-500 space-y-1">
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-blue mr-2" />
                    Impact tracking
                  </li>
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-blue mr-2" />
                    Digital certificates
                  </li>
                  <li className="flex items-center">
                    <Check className="w-4 h-4 text-sustainability-blue mr-2" />
                    Community feedback
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Impact Counter Section */}
      <section
        id="impact"
        className="py-20 bg-gradient-to-r from-sustainability-green via-sustainability-green-light to-sustainability-orange"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-white">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Our Global Impact
            </h2>
            <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto">
              Together, we're making a real difference in communities worldwide
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold mb-2">
                  {impactStats.mealsSaved.toLocaleString()}
                </div>
                <div className="text-lg text-white/90 mb-1">Meals Saved</div>
                <div className="text-sm text-white/70">
                  Equivalent to feeding 820 families for a month
                </div>
              </div>

              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold mb-2">
                  {impactStats.ngosSupported.toLocaleString()}
                </div>
                <div className="text-lg text-white/90 mb-1">NGOs Supported</div>
                <div className="text-sm text-white/70">
                  Active partners across 45 cities
                </div>
              </div>

              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold mb-2">
                  {(impactStats.co2Reduced / 1000).toFixed(1)}T
                </div>
                <div className="text-lg text-white/90 mb-1">CO₂ Reduced</div>
                <div className="text-sm text-white/70">
                  Equivalent to planting 4,000 trees
                </div>
              </div>

              <div className="text-center">
                <div className="text-4xl sm:text-5xl font-bold mb-2">98%</div>
                <div className="text-lg text-white/90 mb-1">Success Rate</div>
                <div className="text-sm text-white/70">
                  Food successfully redistributed
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-sustainability-orange/10 text-sustainability-orange border-sustainability-orange/20">
              Platform Features
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why Choose FoodShare?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Advanced technology meets social impact in our comprehensive
              platform
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-sustainability-green/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-sustainability-green" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Real-Time Analytics
                </h3>
                <p className="text-gray-600">
                  Track your environmental impact with detailed analytics and
                  beautiful visualizations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-sustainability-orange/10 rounded-lg flex items-center justify-center mb-4">
                  <Globe className="w-6 h-6 text-sustainability-orange" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Global Network
                </h3>
                <p className="text-gray-600">
                  Connect with NGOs and donors worldwide through our expanding
                  global network.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-sustainability-blue/10 rounded-lg flex items-center justify-center mb-4">
                  <Star className="w-6 h-6 text-sustainability-blue" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  AI-Powered Matching
                </h3>
                <p className="text-gray-600">
                  Smart algorithms match food donations with the most suitable
                  NGOs for maximum impact.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-lg flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">FoodShare</span>
              </div>
              <p className="text-gray-400 mb-4">
                Connecting surplus food with those who need it most. Building a
                sustainable future, one meal at a time.
              </p>
              <div className="flex space-x-4">
                <a
                  href="#"
                  className="text-gray-400 hover:text-sustainability-green transition-colors"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-sustainability-green transition-colors"
                >
                  <Twitter className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="text-gray-400 hover:text-sustainability-green transition-colors"
                >
                  <Instagram className="w-5 h-5" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a
                    href="#how-it-works"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    How It Works
                  </a>
                </li>
                <li>
                  <Link
                    to="/donate"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    Donate Food
                  </Link>
                </li>
                <li>
                  <Link
                    to="/partner"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    Partner with Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/about"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link
                    to="/help"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    to="/privacy"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    to="/terms"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="hover:text-sustainability-green transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-semibold mb-4">Contact Info</h3>
              <div className="space-y-3 text-gray-400">
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>hello@foodshare.org</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPinIcon className="w-4 h-4" />
                  <span>San Francisco, CA</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>
              &copy; 2024 FoodShare. All rights reserved. Made with ❤�� for a
              better world.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
