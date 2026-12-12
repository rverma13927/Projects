package main

import (
	"fmt"
	"io"
	"net/http"
	"os"
)

func main(){
	// create a dummy file

	 file, err  := os.Create("testing.go");
	 defer file.Close();
	 if err == nil{
		res,_ := http.Get("https://raw.githubusercontent.com/sd2995/GoLang/main/HelloWorldGo/main.go");
		
		defer res.Body.Close()

		io.Copy(file,res.Body);

		file,_ := os.Open("testing.go");

		buffer,err:= io.ReadAll(file);
		if err!=nil{
			fmt.Print(err);
		}
		fmt.Println(string(buffer));
		

	}

}