import React, { useState } from 'react'
import './AddProduct.css'
import upload_area from '../../assets/upload_area.svg'

const AddProduct = () => {

    const [image, setImage] = useState(false);
    const [productDetails, setProductDetails] = useState({
        name: "",
        image: "",
        category: "women",
        new_price: "",
        old_price: ""
    });

    const imageHandler = (e) => {
        setImage(e.target.files[0]);
    }

    const changeHandler = (e) => {
        setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
    }

    const Add_Product = async () => {
        // Validate before doing anything
        if (!image) {
            alert("Please select a product image");
            return;
        }
        if (!productDetails.name || !productDetails.new_price || !productDetails.old_price) {
            alert("Please fill in all fields");
            return;
        }

        try {
            // Step 1: Upload image
            const formData = new FormData();
            formData.append('product', image);

            const uploadResp = await fetch('http://localhost:4000/upload', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                body: formData,
            });
            const uploadData = await uploadResp.json();

            if (!uploadData.success) {
                alert("Image upload failed");
                return;
            }

            // Step 2: Build a fresh product object — do NOT mutate state directly
            const product = {
                name: productDetails.name,
                image: uploadData.image_url,   // ✅ use upload response directly
                category: productDetails.category,
                new_price: Number(productDetails.new_price),  // ✅ ensure numbers
                old_price: Number(productDetails.old_price),
            };

            console.log("Sending product:", product);

            // Step 3: Add product
            const addResp = await fetch('http://localhost:4000/addproduct', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(product),  // ✅ plain object, stringify once
            });
            const addData = await addResp.json();

            if (addData.success) {
                alert("Product Added Successfully!");
                // Reset form
                setProductDetails({
                    name: "",
                    image: "",
                    category: "women",
                    new_price: "",
                    old_price: ""
                });
                setImage(false);
            } else {
                alert("Failed to add product: " + (addData.message || "Unknown error"));
            }

        } catch (error) {
            console.error("Error adding product:", error);
            alert("Something went wrong: " + error.message);
        }
    }

    return (
        <div className='add-product'>
            <div className='addproduct-itemfield'>
                <p>Product title</p>
                <input
                    value={productDetails.name}
                    onChange={changeHandler}
                    type="text"
                    name='name'
                    placeholder='Type here'
                />
            </div>
            <div className="addproduct-price">
                <div className="addproduct-itemfield">
                    <p>Price</p>
                    <input
                        value={productDetails.old_price}
                        onChange={changeHandler}
                        type="text"
                        name='old_price'
                        placeholder='Type here'
                    />
                </div>
                <div className="addproduct-itemfield">
                    <p>Offer Price</p>
                    <input
                        value={productDetails.new_price}
                        onChange={changeHandler}
                        type="text"
                        name='new_price'
                        placeholder='Type here'
                    />
                </div>
            </div>

            <div className="addproduct-itemfield">
                <p>Product Category</p>
                <select
                    value={productDetails.category}
                    onChange={changeHandler}
                    name="category"
                    className='addproduct-selector'
                >
                    <option value="women">Women</option>
                    <option value="men">Men</option>
                    <option value="kid">Kid</option>
                </select>
            </div>

            <div className="addproduct-itemfields">
                <label htmlFor="file-input">
                    <img
                        src={image ? URL.createObjectURL(image) : upload_area}
                        alt=""
                        className='addproduct-thumbnail-img'
                    />
                </label>
                <input
                    onChange={imageHandler}
                    type="file"
                    name="image"
                    id="file-input"
                    hidden
                />
            </div>

            <button onClick={Add_Product} className='addproduct-btn'>ADD</button>
        </div>
    )
}

export default AddProduct