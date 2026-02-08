import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Zap,
  Users,
  Calendar,
  Award,
  BarChart3,
  Shield,
  CheckCircle,
  Star,
  Play,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/Logo";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const features = [
  {
    icon: Calendar,
    title: "Easy Workshop Creation",
    description: "Create and manage workshops in minutes with our intuitive interface",
  },
  {
    icon: Users,
    title: "Participant Management",
    description: "Track registrations, attendance, and communicate with participants",
  },
  {
    icon: BarChart3,
    title: "Powerful Analytics",
    description: "Get insights into your workshop performance and revenue trends",
  },
  {
    icon: Award,
    title: "Auto Certificates",
    description: "Generate verifiable certificates automatically for attendees",
  },
  {
    icon: Shield,
    title: "Secure Payments",
    description: "Accept payments securely with escrow protection",
  },
  {
    icon: Zap,
    title: "Real-time Updates",
    description: "Live seat availability, instant confirmations, and notifications",
  },
];

const stats = [
  { value: "10K+", label: "Workshops Hosted" },
  { value: "500K+", label: "Participants" },
  { value: "1000+", label: "Verified Hosts" },
  { value: "₹50Cr+", label: "Revenue Generated" },
];

const testimonials = [
  {
    name: "Dr. Priya Sharma",
    role: "AI Researcher, IIT Delhi",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya",
    content: "WorkshopHub has transformed how we conduct training programs. The platform is intuitive and the analytics help us improve continuously.",
    rating: 5,
  },
  {
    name: "Rahul Verma",
    role: "Founder, CodeCraft Academy",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul",
    content: "From 10 participants to 500+ per workshop, WorkshopHub helped us scale our training business efficiently.",
    rating: 5,
  },
  {
    name: "Sneha Reddy",
    role: "Student, NIT Warangal",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha",
    content: "Found amazing workshops in my domain. The certificate verification feature is super helpful for my resume!",
    rating: 5,
  },
];



export default function LandingPage() {
  const { user, isHost, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const getDashboardLink = () => {
    if (isHost) return "/host";
    if (isAdmin) return "/admin";
    return "/dashboard";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Logo size="md" />
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">How it Works</a>
            <a href="#testimonials" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Testimonials</a>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10 border border-primary/20">
                      <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
                      <AvatarFallback>{user.displayName?.substring(0, 2).toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.displayName}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate(getDashboardLink())}>
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button className="gradient-primary text-primary-foreground shadow-glow" asChild>
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(174_72%_40%/0.15),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(16_85%_60%/0.1),transparent_50%)]" />

        <div className="container relative mx-auto px-4 py-24 md:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 px-4 py-1 pointer-events-none">
              🎉 Trusted by 1000+ Colleges & Organizations
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold font-display tracking-tight text-white mb-6">
              Discover, Host & Manage
              <span className="block text-gradient-primary mt-2">Workshops Effortlessly</span>
            </h1>
            <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-8">
              The ultimate platform connecting learners with expert trainers. Host workshops, manage participants, and grow your training business.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="gradient-primary text-primary-foreground shadow-glow text-lg px-8 cursor-pointer" onClick={() => {
                const user = auth.currentUser;
                // Just minimal check here since hook might be complex to integrate fully in this file if we didn't import it at top
                if (user) {
                  // We can check role via local storage or assume participant for now, but better to redirect to dashboard which handles logic
                  window.location.href = "/dashboard"; // Simple redirect, let AuthGuard handle it
                } else {
                  window.location.href = "/register?role=host";
                }
              }}>
                Start Hosting <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 text-lg px-8">
                <Play className="mr-2 h-5 w-5" /> Watch Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-3xl md:text-4xl font-bold text-white">{stat.value}</p>
                  <p className="text-white/60 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="hsl(var(--background))" />
          </svg>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 pointer-events-none">Features</Badge>
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful tools for hosts and seamless experience for participants
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <Card
                key={feature.title}
                className="border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group animate-fade-in"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-accent/10 text-accent border-accent/20 pointer-events-none">How it Works</Badge>
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Get Started in 3 Simple Steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { step: "1", title: "Create Your Profile", description: "Sign up as a host or participant. Hosts can verify their organization for added credibility." },
              { step: "2", title: "Host or Discover", description: "Create workshops with all details or browse thousands of workshops across domains." },
              { step: "3", title: "Learn & Grow", description: "Attend workshops, get certified, and build your skills. Hosts track revenue and analytics." },
            ].map((item, idx) => (
              <div key={item.step} className="relative text-center">
                <div className="h-16 w-16 rounded-full gradient-primary text-primary-foreground font-bold text-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
                  {item.step}
                </div>
                {idx < 2 && (
                  <ChevronRight className="hidden md:block absolute top-8 -right-4 h-8 w-8 text-muted-foreground/30" />
                )}
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 pointer-events-none">Testimonials</Badge>
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
              Loved by Thousands
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {testimonials.map((testimonial, idx) => (
              <Card
                key={testimonial.name}
                className="border-border/50 animate-fade-in"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6">"{testimonial.content}"</p>
                  <div className="flex items-center gap-3">
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="h-10 w-10 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <Card className="border-0 bg-gradient-to-br from-sidebar to-sidebar/80 text-white overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(174_72%_40%/0.2),transparent_50%)]" />
            <CardContent className="p-12 md:p-16 text-center relative">
              <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">
                Ready to Transform Your Training?
              </h2>
              <p className="text-lg text-white/70 max-w-2xl mx-auto mb-8">
                Join thousands of hosts and participants already using WorkshopHub
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" className="gradient-primary text-primary-foreground shadow-glow text-lg px-8" asChild>
                  <Link to="/host">
                    Start Hosting Free <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 text-lg px-8" asChild>
                  <Link to="/workshops">
                    Browse Workshops
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Logo size="md" />
              <p className="text-sm text-muted-foreground mt-4">
                The ultimate platform for discovering, hosting, and managing workshops across India.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Browse Workshops</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Become a Host</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Enterprise</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Community</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Refund Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2025 WorkshopHub. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
