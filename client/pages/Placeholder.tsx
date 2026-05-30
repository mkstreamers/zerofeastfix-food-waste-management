import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { ArrowLeft, Leaf, Construction, Sparkles } from "lucide-react";

interface PlaceholderProps {
  title: string;
  description: string;
  features?: string[];
}

export default function Placeholder({
  title,
  description,
  features = [],
}: PlaceholderProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-orange-50">
      {/* Header Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">FoodShare</span>
            </Link>

            <Link to="/">
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-sustainability-green"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-0">
              <CardHeader className="pb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-sustainability-orange to-sustainability-orange-light rounded-full flex items-center justify-center mx-auto mb-4">
                  <Construction className="w-8 h-8 text-white" />
                </div>

                <Badge className="mb-4 bg-sustainability-orange/10 text-sustainability-orange border-sustainability-orange/20 mx-auto">
                  <Sparkles className="w-4 h-4 mr-1" />
                  Coming Soon
                </Badge>

                <CardTitle className="text-3xl font-bold text-gray-900 mb-3">
                  {title}
                </CardTitle>

                <p className="text-lg text-gray-600 mb-6">{description}</p>

                {features.length > 0 && (
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900 mb-3">
                      This page will include:
                    </h3>
                    <ul className="space-y-2 text-gray-600">
                      {features.map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <div className="w-2 h-2 bg-sustainability-green rounded-full mr-3"></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardHeader>

              <CardContent className="pt-0">
                <div className="border-t border-gray-200 pt-6">
                  <p className="text-sm text-gray-500 mb-6">
                    Want to see this page implemented? Continue the conversation
                    and I'll build it for you!
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link to="/">
                      <Button className="bg-sustainability-green hover:bg-sustainability-green-dark text-white">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Return Home
                      </Button>
                    </Link>

                    <Button
                      variant="outline"
                      className="border-sustainability-orange text-sustainability-orange hover:bg-sustainability-orange hover:text-white"
                    >
                      Request Implementation
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
