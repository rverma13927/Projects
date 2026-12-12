package main
import (
	"fmt"
)
type Server struct{
	port int
	host string
}

func NewServer(host string,port int) *Server{
	g:= Server{host: host,port:port};
	fmt.Printf("Address1111 of server instance: %p\n", &g)
	return *g;
	// return Server{host: host,port:port};
}

func (s *Server) Start() {
	// 
	fmt.Println(s.host,s.port);
	fmt.Printf("Address444444444444 of server instance: %p\n", &s)
	s.host="fdf";
	
}

func main(){
	g := NewServer("localhost",8080);
	g.Start();
	fmt.Printf("Address of server instance: %p\n", &g)
	fmt.Println(g.host);
}