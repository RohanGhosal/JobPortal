package org.rohan.jobportal.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;


@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
public class JobPost {
    @Id
    private int postId;
    @NotBlank(message = "Profile is required")
    private String postProfile;

    @NotBlank(message = "Description is required")
    @Column(columnDefinition = "TEXT")
    private String postDesc;

    @Min(value = 0, message = "Experience cannot be negative")
    private int reqExperience;
    @NotNull(message = "Tech stack is required")
    private List<@NotBlank(message = "Skill must not be blank") String> postTechStack;

}
