document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Animation
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => observer.observe(el));

    // Hero Mouse Parallax Effect
    const hero = document.querySelector('.hero');
    const heroBg = document.querySelector('.hero::before'); // note: can't select pseudo-elements directly, use style on parent or a real element

    // Re-select because we can't style pseudo-elements easily with JS, better to use a real bg div
    // But since I used ::before, I'll apply style to the hero to set a CSS variable
    hero.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        hero.style.setProperty('--mouse-x', (x - 0.5) * 30 + 'px');
        hero.style.setProperty('--mouse-y', (y - 0.5) * 30 + 'px');
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Free Board Logic (LocalStorage) ---
    const boardForm = document.getElementById('boardForm');
    const boardList = document.getElementById('boardList');
    const adminBtn = document.getElementById('adminBtn');
    
    let isAdmin = sessionStorage.getItem('isAdmin') === 'true';

    if (adminBtn) {
        const adminModal = document.getElementById('adminModal');
        const adminIdInput = document.getElementById('adminId');
        const adminPwInput = document.getElementById('adminPw');
        const adminLoginBtn = document.getElementById('adminLoginBtn');
        const adminCancelBtn = document.getElementById('adminCancelBtn');

        adminBtn.addEventListener('click', () => {
            if (isAdmin) {
                if (confirm('관리자 모드를 종료하시겠습니까?')) {
                    isAdmin = false;
                    sessionStorage.setItem('isAdmin', 'false');
                    alert('관리자 모드가 해제되었습니다.');
                    location.reload();
                }
            } else {
                if (adminModal) adminModal.style.display = 'flex';
            }
        });

        if (adminModal) {
            adminCancelBtn.addEventListener('click', () => {
                adminModal.style.display = 'none';
                adminIdInput.value = '';
                adminPwInput.value = '';
            });

            adminLoginBtn.addEventListener('click', () => {
                const id = adminIdInput.value;
                const pw = adminPwInput.value;
                
                if (id === '김세호' && pw === '20251621') {
                    isAdmin = true;
                    sessionStorage.setItem('isAdmin', 'true');
                    adminModal.style.display = 'none';
                    adminIdInput.value = '';
                    adminPwInput.value = '';
                    alert('관리자 모드로 로그인했습니다.');
                    location.reload();
                } else {
                    alert('정보가 일치하지 않습니다.');
                }
            });
        }
    }

    if (boardForm && boardList) {
        let posts = JSON.parse(localStorage.getItem('freeBoardPosts')) || [];

        const showFormBtn = document.getElementById('showFormBtn');
        if (showFormBtn) {
            showFormBtn.addEventListener('click', () => {
                boardForm.style.display = 'block';
                showFormBtn.style.display = 'none';
                boardForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }

        const boardSecret = document.getElementById('boardSecret');
        const boardSecretPw = document.getElementById('boardSecretPw');
        if (boardSecret) {
            boardSecret.addEventListener('change', () => {
                if (boardSecretPw) {
                    boardSecretPw.style.display = boardSecret.checked ? 'block' : 'none';
                }
            });
        }

        window.unlockSecretPost = (index) => {
            let pw = prompt('비밀번호를 입력하세요:');
            if (pw === posts[index].secretPw) {
                document.getElementById(`lockNotice-${index}`).style.display = 'none';
                document.getElementById(`postBody-${index}`).style.display = 'block';
            } else if (pw !== null) {
                alert('비밀번호가 일치하지 않습니다.');
            }
        };

        const savePosts = () => {
            localStorage.setItem('freeBoardPosts', JSON.stringify(posts));
        };

        window.deletePost = (pIndex) => {
            if (!isAdmin) return alert('관리자 권한이 필요합니다.');
            if (confirm('이 게시글을 삭제하시겠습니까?')) {
                posts.splice(pIndex, 1);
                savePosts();
                renderPosts();
            }
        };

        window.editPost = (pIndex) => {
            if (!isAdmin) return alert('관리자 권한이 필요합니다.');
            const newContent = prompt('게시글을 수정합니다:', posts[pIndex].content);
            if (newContent !== null && newContent.trim() !== '') {
                posts[pIndex].content = newContent;
                savePosts();
                renderPosts();
            }
        };

        window.deleteReply = (pIndex, rIndex) => {
            if (!isAdmin) return alert('관리자 권한이 필요합니다.');
            if (confirm('이 답글을 삭제하시겠습니까?')) {
                posts[pIndex].replies.splice(rIndex, 1);
                savePosts();
                renderPosts();
            }
        };

        const renderPosts = () => {
             boardList.innerHTML = '';
             if (posts.length === 0) {
                 boardList.innerHTML = '<p style="text-align:center; color:#999; margin-top:20px;">등록된 게시글이 없습니다. 첫 번째 글을 남겨주세요!</p>';
                 return;
             }

             posts.forEach((post, postIndex) => {
                 const postEl = document.createElement('div');
                 postEl.className = 'board-post';
                 
                 let repliesHtml = '';
                 if (post.replies && post.replies.length > 0) {
                     repliesHtml = `<div class="replies-container">` + 
                         post.replies.map((r, rIndex) => `
                             <div class="reply-item">
                                 <div style="display:flex; justify-content:space-between; align-items:center;">
                                     <div><strong>${r.author}</strong> <span style="color:#aaa; font-size:0.8rem; margin-left:10px;">${r.date}</span></div>
                                     ${isAdmin ? `<button type="button" style="color:red; background:none; border:none; cursor:pointer; font-size:0.8rem; text-decoration:underline;" onclick="deleteReply(${postIndex}, ${rIndex})">삭제</button>` : ''}
                                 </div>
                                 <p style="margin-top:8px; white-space:pre-wrap;">${r.content}</p>
                             </div>
                         `).join('') + `</div>`;
                 }

                 let adminPostControls = isAdmin ? `
                     <div>
                         <button type="button" style="color:#0056D2; background:none; border:none; cursor:pointer; font-size:0.85rem; text-decoration:underline; margin-right:10px;" onclick="editPost(${postIndex})">수정</button>
                         <button type="button" style="color:red; background:none; border:none; cursor:pointer; font-size:0.85rem; text-decoration:underline;" onclick="deletePost(${postIndex})">게시글 삭제</button>
                     </div>
                 ` : '';

                 let isLocked = post.isSecret && !isAdmin;
                 let lockNoticeStyle = isLocked ? 'display: flex;' : 'display: none;';
                 let postBodyStyle = isLocked ? 'display: none;' : 'display: block;';

                 postEl.innerHTML = `
                     <div class="post-header">
                         <span class="post-author" style="margin-right:15px; display:inline-block; max-width:100%;">${post.author} <span style="font-size:0.8rem; color:#888; word-break: break-all;">(${post.email})</span></span>
                         <span style="font-size:0.85rem; color:#999; flex-shrink:0;">${post.date}</span>
                      </div>
                      
                      <!-- Lock Notice -->
                      <div id="lockNotice-${postIndex}" style="${lockNoticeStyle} color: #888; align-items: center; justify-content: center; gap: 8px; cursor: pointer; padding: 20px 0; background: #f9f9f9; border: 1px solid #eee; border-radius: 6px;" onclick="unlockSecretPost(${postIndex})">
                          <span style="font-size:1.2rem;">🔒</span> 비밀글입니다. (클릭하여 비밀번호 입력)
                      </div>

                      <!-- Actual Post Body -->
                      <div id="postBody-${postIndex}" style="${postBodyStyle}">
                         <div class="post-content">${post.content}</div>
                         <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                             <button type="button" class="reply-btn" onclick="toggleReplyForm(${postIndex})">답글 달기</button>
                             ${adminPostControls}
                         </div>
                         ${repliesHtml}
                         <div class="reply-form" id="replyForm-${postIndex}">
                             <div style="display:flex; gap:10px;">
                                 <input type="text" id="replyName-${postIndex}" placeholder="이름" style="flex:1; padding:10px; border:1px solid #ddd; border-radius:6px;">
                             </div>
                             <textarea id="replyContent-${postIndex}" rows="2" placeholder="답글 내용" style="padding:10px; border:1px solid #ddd; border-radius:6px;"></textarea>
                             <button type="button" class="btn btn-primary" onclick="submitReply(${postIndex})" style="padding:8px 15px; font-size:0.85rem; align-self:flex-start;">답글 등록</button>
                         </div>
                      </div>
                 `;
                 boardList.prepend(postEl);
             });
        };

        window.toggleReplyForm = (index) => {
            const form = document.getElementById(`replyForm-${index}`);
            form.classList.toggle('active');
        };

        window.submitReply = (index) => {
            const nameInput = document.getElementById(`replyName-${index}`);
            const contentInput = document.getElementById(`replyContent-${index}`);
            
            if (!nameInput.value || !contentInput.value) {
                alert('이름과 내용을 모두 입력해주세요.');
                return;
            }

            if (!posts[index].replies) {
                posts[index].replies = [];
            }

            posts[index].replies.push({
                author: nameInput.value,
                content: contentInput.value,
                date: new Date().toLocaleString('ko-KR')
            });

            savePosts();
            renderPosts();
        };

        boardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('boardName').value;
            const email = document.getElementById('boardEmail').value;
            const content = document.getElementById('boardMessage').value;
            const isSecret = document.getElementById('boardSecret') ? document.getElementById('boardSecret').checked : false;
            const secretPw = isSecret ? document.getElementById('boardSecretPw').value : '';

            if (isSecret && !secretPw) {
                alert('비밀글로 작성하시려면 비밀번호를 입력해주세요.');
                return;
            }

            posts.push({
                author: name,
                email: email,
                content: content,
                date: new Date().toLocaleString('ko-KR'),
                isSecret: isSecret,
                secretPw: secretPw,
                replies: []
            });

            savePosts();
            renderPosts();
            boardForm.reset();
            const pwField = document.getElementById('boardSecretPw');
            if(pwField) pwField.style.display = 'none';
            
            boardForm.style.display = 'none';
            if (showFormBtn) showFormBtn.style.display = 'inline-block';
        });

        // Initial render
        renderPosts();
    }
});
