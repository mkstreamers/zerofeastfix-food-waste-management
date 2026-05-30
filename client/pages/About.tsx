import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Leaf,
  Heart,
  Globe,
  Recycle,
  Users,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-orange-50">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">FoodShare</span>
            </Link>
            <div className="flex gap-2">
              <Link to="/">
                <Button
                  variant="ghost"
                  className="text-gray-600 hover:text-sustainability-green"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Home
                </Button>
              </Link>
              <Link to="/register">
                <Button className="bg-sustainability-green hover:bg-sustainability-green-dark">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <Badge className="mb-3 bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">
              About Us
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              Reducing Food Waste. Feeding Communities.
            </h1>
            <p className="text-gray-600 mt-3 max-w-2xl mx-auto">
              We connect surplus food from donors with NGOs to ensure nutritious
              meals reach people in need—sustainably and efficiently.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-10">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-sustainability-green/10 rounded-lg flex items-center justify-center mb-2">
                  <Heart className="w-6 h-6 text-sustainability-green" />
                </div>
                <CardTitle>Our Mission</CardTitle>
                <CardDescription>
                  Create a world where no edible food is wasted and no person
                  sleeps hungry.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-sustainability-orange/10 rounded-lg flex items-center justify-center mb-2">
                  <Recycle className="w-6 h-6 text-sustainability-orange" />
                </div>
                <CardTitle>What We Do</CardTitle>
                <CardDescription>
                  Match donors and NGOs, coordinate pickups, and track impact in
                  real time.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="w-12 h-12 bg-sustainability-blue/10 rounded-lg flex items-center justify-center mb-2">
                  <Globe className="w-6 h-6 text-sustainability-blue" />
                </div>
                <CardTitle>Our Approach</CardTitle>
                <CardDescription>
                  Technology-first, community-driven, and transparent operations
                  at scale.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-12">
            <Card className="lg:col-span-2 border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Our Story</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-gray-700">
                <p>
                  FoodShare began with a simple question: how can we redirect
                  surplus food to communities who need it today? We built a
                  platform that empowers local businesses, donors, and NGOs to
                  collaborate seamlessly.
                </p>
                <p>
                  Since launch, our network has grown across cities, enabling
                  thousands of pickups and providing real-time analytics for
                  measurable outcomes. Every connection saves resources and
                  provides dignity through nutritious meals.
                </p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Core Values</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-sustainability-green mt-0.5" />
                  <div>
                    <p className="font-medium">Safety & Quality</p>
                    <p className="text-sm text-gray-600">
                      Food safety and responsible handling come first, always.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-sustainability-blue mt-0.5" />
                  <div>
                    <p className="font-medium">Community</p>
                    <p className="text-sm text-gray-600">
                      We work with local partners to maximize impact
                      sustainably.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Recycle className="w-5 h-5 text-sustainability-orange mt-0.5" />
                  <div>
                    <p className="font-medium">Sustainability</p>
                    <p className="text-sm text-gray-600">
                      Minimizing waste and carbon emissions guides our
                      decisions.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mb-12">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
                <CardDescription>
                  Key details for donors and NGO partners
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="a1">
                    <AccordionTrigger>
                      How does FoodShare verify NGOs?
                    </AccordionTrigger>
                    <AccordionContent>
                      NGOs complete a verification process including
                      documentation, capacity checks, and service area review.
                      Admins approve applications before they can accept
                      donations.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="a2">
                    <AccordionTrigger>
                      Is there a cost to use the platform?
                    </AccordionTrigger>
                    <AccordionContent>
                      FoodShare is free for donors and NGOs. Optional premium
                      services for logistics and analytics may be introduced to
                      sustain operations.
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="a3">
                    <AccordionTrigger>
                      How do you ensure food safety?
                    </AccordionTrigger>
                    <AccordionContent>
                      We provide clear guidelines and require NGOs to comply
                      with local regulations. Time-based expiry, handling
                      instructions, and temperature-sensitive tags help keep
                      food safe.
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-bold mb-3">
              Ready to make an impact?
            </h2>
            <p className="text-gray-600 mb-6">
              Join our network as a donor or NGO partner and help us reduce
              waste today.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/donate">
                <Button className="bg-sustainability-green hover:bg-sustainability-green-dark">
                  Donate Food
                </Button>
              </Link>
              <Link to="/partner">
                <Button
                  variant="outline"
                  className="border-sustainability-orange text-sustainability-orange hover:bg-sustainability-orange hover:text-white"
                >
                  Partner NGO
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
