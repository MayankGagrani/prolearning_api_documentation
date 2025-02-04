import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { GetLibrary } from '../../services/LibraryService';
import { logout } from '../../redux';
import { LOGIN } from '../../services/Routes';
import { Image } from 'react-bootstrap';
import FreeText from "../../assests/images/Free-text.svg";

const MyLibrary = (props) => {
  const [books, setBooks] = useState([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setloading] = useState(false);

  const fetchBooks = async () => {
    setloading(true);
    try {
      const response = await GetLibrary();
      if (response.status === 200) {
        setBooks(Array.isArray(response.data) ? response.data : []);
        setloading(false);
      }
    }
    catch (error) {
      if (error.response && error.response.status === 401) {
        dispatch(logout());
        navigate(LOGIN);
      }
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const OnCourseClick = async (id, VBID) => {
    console.log("Course Clicked");
  };

  return (
    <div className="page-container" >
      {loading ? (
        <div>
          <h1>My Library</h1>
          <div id="staticloader">
            <div className="circle"></div>
            <div className="circle"></div>
            <div className="circle"></div>
            <div className="circle"></div>
            <div className="circle"></div>
          </div>
        </div>
      ) : (
        <div className="my-library">
          <h1> My Library</h1>
          <div className="row d-flex align-content-end flex-wrap mylibrary-wrapper">
            {books?.map((book) => (
              <a
                key={book.id}
                className="mylibrary-card"
                onClick={() => OnCourseClick(book.id, book.vbid)}
                data-bs-toggle="tooltip"
                data-bs-placement="left"
                title={book.vbid}
                data-bs-delay="50"
              >
                <Image
                  src={`https://covers-dev.vitalbook.com/vbid/${book.vbid}/width/120?style=preview`}
                  alt={`${book.title} cover`}
                />
                <div className="free-tag">
                  <Image src={FreeText} alt="free-tag" />
                </div>

                <div className="course-body">
                  <div>
                    <h3>{book.title}</h3>
                    <p className="description">{book.description}</p>
                  </div>
                  <div className="my-library-card-body">
                    <div className="mb-3">
                      <p className="mb-2">
                        Progress :{" "}
                        {book.progress_percentage > 100
                          ? 100
                          : book.progress_percentage}
                        %
                      </p>
                      <div className="progress">
                        <div
                          className="progress-bar"
                          style={{ width: `${book.progress_percentage}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="d-flex flex-column card-activity mb-3">
                      <div className="d-flex flex-col justify-content-between">
                        <span>Module Completed:</span>
                        <strong>{book.module_complete}</strong>
                      </div>
                    </div>

                    <div className="d-flex justify-content-between">
                      <div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent triggering the onClick from the parent
                          }}
                          className="btn-view-details"
                          style={{ marginRight: "8px" }}
                        >
                          Details
                        </button>
                      </div>
                      <div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent triggering the onClick from the parent
                            OnCourseClick(book.id, book.vbid);
                          }}
                          className="btn-resume"
                        >
                          {book.progress_percentage === 0
                            ? "Start Course"
                            : book.progress_percentage === 100
                              ? "Completed"
                              : "Resume"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MyLibrary
