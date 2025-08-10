import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Calendar, Filter } from "lucide-react";
import { EventCard } from "./EventCard";
import { AddEventModal } from "./AddEventModal";
import { Event, EventFormData, EventCategory } from "@/types/event";
import { format, isAfter, isBefore, addDays, startOfDay } from "date-fns";

export const Dashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState<EventCategory | "all">("all");
  const [filterPeriod, setFilterPeriod] = useState<"all" | "today" | "week" | "month">("week");

  // Load events from localStorage on mount
  useEffect(() => {
    const savedEvents = localStorage.getItem('dashboard-events');
    if (savedEvents) {
      setEvents(JSON.parse(savedEvents));
    } else {
      // Add some sample data
      const sampleEvents: Event[] = [
        {
          id: '1',
          title: 'Mom\'s Birthday',
          description: 'Don\'t forget to call and send a gift!',
          date: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
          time: '14:00',
          category: 'birthday',
          priority: 'high',
          createdAt: new Date().toISOString()
        },
        {
          id: '2',
          title: 'Team Meeting',
          description: 'Weekly team sync and project updates',
          date: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
          time: '10:00',
          category: 'meeting',
          priority: 'medium',
          createdAt: new Date().toISOString()
        },
        {
          id: '3',
          title: 'Electricity Bill',
          description: 'Monthly electricity bill payment due',
          date: format(addDays(new Date(), 5), 'yyyy-MM-dd'),
          category: 'bill',
          priority: 'high',
          isRecurring: true,
          createdAt: new Date().toISOString()
        }
      ];
      setEvents(sampleEvents);
    }
  }, []);

  // Save events to localStorage whenever events change
  useEffect(() => {
    localStorage.setItem('dashboard-events', JSON.stringify(events));
  }, [events]);

  const handleAddEvent = (formData: EventFormData) => {
    const newEvent: Event = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString()
    };
    setEvents(prev => [newEvent, ...prev]);
  };

  const handleEditEvent = (formData: EventFormData) => {
    if (!editingEvent) return;
    
    const updatedEvent: Event = {
      ...editingEvent,
      ...formData
    };
    setEvents(prev => prev.map(event => 
      event.id === editingEvent.id ? updatedEvent : event
    ));
    setEditingEvent(null);
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(event => event.id !== id));
  };

  const handleEditClick = (event: Event) => {
    setEditingEvent(event);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
  };

  // Filter events based on search and filters
  const filteredEvents = events.filter(event => {
    // Search filter
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    
    // Category filter
    const matchesCategory = filterCategory === "all" || event.category === filterCategory;
    
    // Period filter
    const eventDate = startOfDay(new Date(event.date));
    const today = startOfDay(new Date());
    let matchesPeriod = true;
    
    if (filterPeriod === "today") {
      matchesPeriod = format(eventDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
    } else if (filterPeriod === "week") {
      matchesPeriod = isAfter(eventDate, addDays(today, -1)) && isBefore(eventDate, addDays(today, 7));
    } else if (filterPeriod === "month") {
      matchesPeriod = isAfter(eventDate, addDays(today, -1)) && isBefore(eventDate, addDays(today, 30));
    }
    
    return matchesSearch && matchesCategory && matchesPeriod;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const upcomingEventsCount = events.filter(event => 
    new Date(event.date) >= startOfDay(new Date())
  ).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-hero text-white">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Event & Reminder Dashboard</h1>
              <p className="text-white/80">Stay organized with all your important dates</p>
            </div>
            <Button 
              onClick={() => setIsModalOpen(true)}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
              size="lg"
            >
              <Plus className="mr-2 h-5 w-5" />
              Add Event
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-gradient-card border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground">Total Events</p>
                <p className="text-2xl font-bold text-foreground">{events.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </Card>
          
          <Card className="p-6 bg-gradient-card border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground">Upcoming</p>
                <p className="text-2xl font-bold text-foreground">{upcomingEventsCount}</p>
              </div>
              <Badge className="bg-gradient-primary text-primary-foreground">
                Active
              </Badge>
            </div>
          </Card>
          
          <Card className="p-6 bg-gradient-card border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground">This Week</p>
                <p className="text-2xl font-bold text-foreground">
                  {events.filter(event => {
                    const eventDate = new Date(event.date);
                    const today = new Date();
                    return isAfter(eventDate, addDays(today, -1)) && isBefore(eventDate, addDays(today, 7));
                  }).length}
                </p>
              </div>
              <Filter className="h-8 w-8 text-accent" />
            </div>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="p-6 mb-8 bg-gradient-card border-border/50">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background/50"
              />
            </div>
            
            <Select value={filterCategory} onValueChange={(value: EventCategory | "all") => setFilterCategory(value)}>
              <SelectTrigger className="w-full sm:w-[180px] bg-background/50">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="birthday">Birthday</SelectItem>
                <SelectItem value="bill">Bill</SelectItem>
                <SelectItem value="meeting">Meeting</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={filterPeriod} onValueChange={(value: "all" | "today" | "week" | "month") => setFilterPeriod(value)}>
              <SelectTrigger className="w-full sm:w-[180px] bg-background/50">
                <SelectValue placeholder="Time Period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Events List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-foreground">
              {filterPeriod === "all" ? "All Events" : 
               filterPeriod === "today" ? "Today's Events" :
               filterPeriod === "week" ? "This Week's Events" : "This Month's Events"}
            </h2>
            <Badge variant="outline" className="text-muted-foreground">
              {filteredEvents.length} events
            </Badge>
          </div>
          
          {filteredEvents.length === 0 ? (
            <Card className="p-8 text-center bg-gradient-card border-border/50">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No events found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || filterCategory !== "all" ? 
                  "Try adjusting your search or filters" : 
                  "Start by adding your first event"}
              </p>
              <Button onClick={() => setIsModalOpen(true)} className="bg-gradient-primary">
                <Plus className="mr-2 h-4 w-4" />
                Add Event
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteEvent}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Event Modal */}
      <AddEventModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={editingEvent ? handleEditEvent : handleAddEvent}
        initialData={editingEvent ? {
          title: editingEvent.title,
          description: editingEvent.description || '',
          date: editingEvent.date,
          time: editingEvent.time || '',
          category: editingEvent.category,
          priority: editingEvent.priority,
          isRecurring: editingEvent.isRecurring || false
        } : undefined}
      />
    </div>
  );
};