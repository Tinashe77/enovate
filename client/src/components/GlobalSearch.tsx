import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, X, Calendar, User, Building2, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function GlobalSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [, setLocation] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);

  const { data: results, isLoading } = trpc.search.global.useQuery(
    { query },
    { enabled: query.length >= 2 }
  );

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClear = () => {
    setQuery("");
    setIsOpen(false);
  };

  const handleNavigate = (path: string) => {
    setLocation(path);
    handleClear();
  };

  const totalResults =
    (results?.sessions.length || 0) +
    (results?.speakers.length || 0) +
    (results?.exhibitors.length || 0);

  return (
    <div className="relative w-full max-w-2xl" ref={searchRef}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search sessions, speakers, exhibitors..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
            onClick={handleClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && query.length >= 2 && (
        <Card className="absolute top-full mt-2 w-full max-h-[500px] overflow-y-auto z-50 shadow-lg">
          <CardContent className="p-4">
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Searching...
              </div>
            ) : totalResults === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No results found for "{query}"
              </div>
            ) : (
              <div className="space-y-6">
                {/* Sessions */}
                {results && results.sessions.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold text-sm">Sessions ({results.sessions.length})</h3>
                    </div>
                    <div className="space-y-2">
                      {results.sessions.map((session: any) => (
                        <div
                          key={session.id}
                          className="p-3 hover:bg-muted rounded-lg cursor-pointer transition-colors"
                          onClick={() => handleNavigate("/schedule")}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{session.title}</p>
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {session.description}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                {session.location && (
                                  <Badge variant="outline" className="text-xs">
                                    {session.location}
                                  </Badge>
                                )}
                                <span className="text-xs text-muted-foreground">
                                  {new Date(session.startTime).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Speakers */}
                {results && results.speakers.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold text-sm">Speakers ({results.speakers.length})</h3>
                    </div>
                    <div className="space-y-2">
                      {results.speakers.map((speaker: any) => (
                        <div
                          key={speaker.id}
                          className="p-3 hover:bg-muted rounded-lg cursor-pointer transition-colors"
                          onClick={() => handleNavigate("/speakers")}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              {speaker.photo && (
                                <img
                                  src={speaker.photo}
                                  alt={speaker.name}
                                  className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{speaker.name}</p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {speaker.title} {speaker.organization && `at ${speaker.organization}`}
                                </p>
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Exhibitors */}
                {results && results.exhibitors.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Building2 className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold text-sm">Exhibitors ({results.exhibitors.length})</h3>
                    </div>
                    <div className="space-y-2">
                      {results.exhibitors.map((exhibitor: any) => (
                        <div
                          key={exhibitor.id}
                          className="p-3 hover:bg-muted rounded-lg cursor-pointer transition-colors"
                          onClick={() => handleNavigate("/exhibitors")}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              {exhibitor.logo && (
                                <img
                                  src={exhibitor.logo}
                                  alt={exhibitor.companyName}
                                  className="h-10 w-10 rounded object-contain flex-shrink-0"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{exhibitor.companyName}</p>
                                <p className="text-xs text-muted-foreground line-clamp-1">
                                  {exhibitor.description}
                                </p>
                                {exhibitor.boothNumber && (
                                  <Badge variant="outline" className="text-xs mt-1">
                                    Booth {exhibitor.boothNumber}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
