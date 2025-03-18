import React from "react";
import SearchIcon from "../../assests/images/icons/PinkSearch.svg";
import SearchImages from "../../assests/images/SearchImages.svg";

const Search = () => {
  return (
    <>
      <div
        style={{ display: "flex", flexDirection: "column", height: "100%"}}
      >
        <div style={{ height: "20%", background: "linear-gradient(269deg, #002244 .23%, #24386e 70.76%)" , position:'relative'}}>
          <div className="search">
            <input
              placeholder="Search by ISBN, title, author or publisher..."
              type="search"
             
            />
        
            <button type="submit" aria-label="Search" className="search-icon">
            <img
            src={SearchIcon}
            alt="Search"
            style={{
              width: "22px",
              height: "22px",
              marginRight: "8px",
              verticalAlign: "middle",
            }}
          />
            </button>
          </div>
        </div>
        <div
          style={{
            height: "80%",
            backgroundColor: "#f0f0f0",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-start",
            alignItems: "center",
            padding: "20px",
            textAlign: "center",
          }}
        >
          <div   style={{
            marginTop:"40px",
            marginBottom:"40px"
          }} >
            <img src={SearchImages} alt="" />
          </div>
          <div
            style={{
              fontWeight: "bold",
              fontSize: "20px",
              marginBottom: "20px",
            }}
          >
            Search across all titles available to you, or dive deeper <br />
            inside books in your library
          </div>

          <div style={{ fontSize: "16px", marginBottom: "20px" }}>
            Search title, author, or ISBN to jump directly to a book.
            <br />
          </div>

          <div style={{ fontSize: "16px" }}>
            Search a keyword or glossary term across all the books in your
            library.
          </div>
        </div>
      </div>
    </>
  );
};

export default Search;