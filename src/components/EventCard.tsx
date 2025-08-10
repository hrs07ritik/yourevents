import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Edit, Trash2 } from "lucide-react";
import { Event } from "@/types/event";
import { format } from "date-fns";

interface EventCardProps {
  event: Event;
  onEdit: (event: Event) => void;
  onDelete: (id: string) => void;
}

const categoryStyles = {
  birthday: "bg-category-birthday-bg text-category-birthday border-category-birthday/20",
  bill: "bg-category-bill-bg text-category-bill border-category-bill/20", 
  meeting: "bg-category-meeting-bg text-category-meeting border-category-meeting/20",
  personal: "bg-category-personal-bg text-category-personal border-category-personal/20"
};

const priorityStyles = {
  low: "bg-muted text-muted-foreground",
  medium: "bg-accent/10 text-accent-foreground",
  high: "bg-destructive/10 text-destructive"
};

export const EventCard = ({ event, onEdit, onDelete }: EventCardProps) => {
  const eventDate = new Date(event.date);
  const isUpcoming = eventDate >= new Date();
  const isToday = format(eventDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');
  
  return (
    <Card className="p-4 bg-gradient-card border-border/50 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={categoryStyles[event.category]}>
            {event.category}
          </Badge>
          <Badge variant="outline" className={priorityStyles[event.priority]}>
            {event.priority}
          </Badge>
          {isToday && (
            <Badge className="bg-gradient-primary text-primary-foreground">
              Today
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onEdit(event)}
            className="h-8 w-8 p-0"
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onDelete(event.id)}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <h3 className="font-semibold text-foreground mb-2 line-clamp-1">
        {event.title}
      </h3>
      
      {event.description && (
        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
          {event.description}
        </p>
      )}
      
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Calendar className="h-4 w-4" />
          <span>{format(eventDate, 'MMM dd, yyyy')}</span>
        </div>
        {event.time && (
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{event.time}</span>
          </div>
        )}
      </div>
    </Card>
  );
};